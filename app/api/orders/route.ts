import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { sendOrderNotification } from '@/lib/email'
import { getCart, clearCart } from '@/lib/cart'
import { requireCSRF } from '@/lib/csrf'
import { 
  sanitizeEmail, 
  sanitizePhone, 
  sanitizeString, 
  sanitizeNumber,
  sanitizeInteger,
  validateAddress,
  validatePostalCode
} from '@/lib/security'
import { apiRateLimit } from '@/lib/rateLimit'
import { logSecurityEvent, getRequestInfo, logPaymentAttempt } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await apiRateLimit(request);
    if (!rateLimitResult.allowed) {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('rate_limit_exceeded', 'warning', 'Rate limit exceeded for order creation', {
        ip,
        userAgent,
        path: '/api/orders',
      });
      return NextResponse.json(
        { error: 'Слишком много запросов. Попробуйте позже.' },
        { status: 429 }
      );
    }

    // CSRF защита
    const csrfCheck = await requireCSRF(request);
    if (!csrfCheck.valid) {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('csrf_failed', 'warning', 'CSRF token validation failed for order creation', {
        ip,
        userAgent,
        path: '/api/orders',
      });
      return NextResponse.json(
        { error: csrfCheck.error },
        { status: 403 }
      );
    }

    const user = getAuthUser(request)
    const body = await request.json()
    const { items, delivery, payment_method } = body

    // Валидация корзины
    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: 'Корзина пуста' },
        { status: 400 }
      )
    }

    // Валидация данных доставки
    if (!delivery) {
      return NextResponse.json(
        { error: 'Данные доставки обязательны' },
        { status: 400 }
      )
    }

    // Валидация и санитизация email
    const sanitizedEmail = sanitizeEmail(delivery.email);
    if (!sanitizedEmail) {
      return NextResponse.json(
        { error: 'Некорректный формат email' },
        { status: 400 }
      );
    }

    // Валидация и санитизация телефона
    const sanitizedPhone = sanitizePhone(delivery.phone);
    if (!sanitizedPhone) {
      return NextResponse.json(
        { error: 'Некорректный формат телефона' },
        { status: 400 }
      );
    }

    // Валидация имени
    const sanitizedName = sanitizeString(delivery.name);
    if (!sanitizedName || sanitizedName.length < 2) {
      return NextResponse.json(
        { error: 'Имя должно содержать минимум 2 символа' },
        { status: 400 }
      );
    }

    // Валидация адреса
    const addressValidation = validateAddress(delivery.address);
    if (!addressValidation.valid) {
      return NextResponse.json(
        { error: addressValidation.error },
        { status: 400 }
      );
    }

    // Валидация города
    const sanitizedCity = sanitizeString(delivery.city);
    if (!sanitizedCity || sanitizedCity.length < 2) {
      return NextResponse.json(
        { error: 'Город должен содержать минимум 2 символа' },
        { status: 400 }
      );
    }

    // Валидация почтового индекса
    const postalCodeValidation = validatePostalCode(delivery.postal_code);
    if (!postalCodeValidation.valid) {
      return NextResponse.json(
        { error: postalCodeValidation.error },
        { status: 400 }
      );
    }

    // Валидация способа оплаты
    const validPaymentMethods = ['card', 'cash', 'online'];
    if (!payment_method || !validPaymentMethods.includes(payment_method)) {
      return NextResponse.json(
        { error: 'Некорректный способ оплаты' },
        { status: 400 }
      );
    }

    // Валидация товаров и вычисление общей суммы
    let total_amount = 0;
    for (const item of items) {
      if (!item.product || !item.product.id || !item.product.price) {
        return NextResponse.json(
          { error: 'Некорректные данные товара' },
          { status: 400 }
        );
      }

      const quantity = sanitizeInteger(item.quantity);
      if (!quantity || quantity <= 0 || quantity > 1000) {
        return NextResponse.json(
          { error: 'Некорректное количество товара' },
          { status: 400 }
        );
      }

      const price = sanitizeNumber(item.product.price);
      if (!price || price <= 0) {
        return NextResponse.json(
          { error: 'Некорректная цена товара' },
          { status: 400 }
        );
      }

      total_amount += price * quantity;
    }

    // Создание заказа
    // Важно: если пользователь авторизован, всегда используем его ID
    // Это гарантирует, что заказ будет связан с пользователем
    const userId = user?.userId || null
    
    const { ip, userAgent } = getRequestInfo(request);
    
    const orderResult = await db.prepare(`
      INSERT INTO orders (
        user_id, total_amount, payment_method, delivery_address, delivery_city,
        delivery_postal_code, customer_name, customer_email, customer_phone, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      userId,
      total_amount,
      payment_method,
      addressValidation.value,
      sanitizedCity,
      postalCodeValidation.value,
      sanitizedName,
      sanitizedEmail,
      sanitizedPhone,
      delivery.notes ? sanitizeString(delivery.notes) : null
    )

    const orderId = Number(orderResult.lastInsertRowid)

    // Добавление товаров заказа
    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, quantity, price)
      VALUES (?, ?, ?, ?)
    `)

    for (const item of items) {
      const quantity = sanitizeInteger(item.quantity)!;
      const price = sanitizeNumber(item.product.price)!;
      const productId = sanitizeInteger(item.product.id);
      
      if (!productId) {
        throw new Error('Некорректный ID товара');
      }
      
      await insertItem.run(orderId, productId, quantity, price);
    }

    // Логирование создания заказа
    logSecurityEvent('data_modification', 'info', 'Order created', {
      ip,
      userAgent,
      userId: userId || undefined,
      orderId,
      totalAmount: total_amount,
      paymentMethod: payment_method,
    });

    // Логирование попытки платежа
    logPaymentAttempt(orderId, total_amount, payment_method, ip);

    // Получение полного заказа с товарами
    const order = await db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as any
    const orderItems = await db.prepare(`
      SELECT oi.*, p.name, p.slug, p.images
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `).all(orderId) as any[]

    // Отправка email-уведомления
    try {
      await sendOrderNotification(order, orderItems.map(item => ({
        ...item,
        product: {
          id: item.product_id,
          name: item.name,
          slug: item.slug,
          images: item.images,
        },
      })))
    } catch (emailError) {
      console.error('Email sending failed:', emailError)
      // Не прерываем создание заказа, если email не отправился
    }

    // Очистка корзины (если пользователь авторизован, очищаем localStorage на клиенте)
    // clearCart() вызывается на клиенте после успешного создания заказа

    return NextResponse.json({
      success: true,
      order: {
        ...order,
        items: orderItems,
      },
    })
  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json(
      { error: 'Ошибка при создании заказа' },
      { status: 500 }
    )
  }
}

