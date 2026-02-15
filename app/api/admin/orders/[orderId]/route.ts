import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { requireCSRF } from '@/lib/csrf'
import { sanitizeString, sanitizeInteger } from '@/lib/security'
import { apiRateLimit } from '@/lib/rateLimit'
import { logSecurityEvent, getRequestInfo, logAdminAction } from '@/lib/logger'

export async function GET(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const user = getAuthUser(request)
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ error: 'Доступ запрещен' }, { status: 403 })
    }

    const orderId = sanitizeInteger(params.orderId);
    if (!orderId) {
      return NextResponse.json({ error: 'Некорректный ID заказа' }, { status: 400 })
    }

    const order = await db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as any;
    
    if (!order) {
      return NextResponse.json({ error: 'Заказ не найден' }, { status: 404 })
    }

    const items = await db.prepare(`
      SELECT oi.*, p.name, p.slug, p.images
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `).all(order.id) as any[]

    return NextResponse.json({
      order: {
        ...order,
        items,
      },
    })
  } catch (error) {
    console.error('Order fetch error:', error)
    return NextResponse.json(
      { error: 'Ошибка при получении заказа' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    // Rate limiting
    const rateLimitResult = await apiRateLimit(request);
    if (!rateLimitResult.allowed) {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('rate_limit_exceeded', 'warning', 'Rate limit exceeded for order update', {
        ip,
        userAgent,
        path: '/api/admin/orders/[orderId]',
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
      logSecurityEvent('csrf_failed', 'warning', 'CSRF token validation failed for order update', {
        ip,
        userAgent,
        path: '/api/admin/orders/[orderId]',
      });
      return NextResponse.json(
        { error: csrfCheck.error },
        { status: 403 }
      );
    }

    const user = getAuthUser(request)
    
    if (!user || user.role !== 'admin') {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('unauthorized_access', 'error', 'Unauthorized access attempt to update order', {
        ip,
        userAgent,
        userId: user?.userId,
        path: '/api/admin/orders/[orderId]',
      });
      return NextResponse.json({ error: 'Доступ запрещен' }, { status: 403 })
    }

    const orderId = sanitizeInteger(params.orderId);
    if (!orderId) {
      return NextResponse.json({ error: 'Некорректный ID заказа' }, { status: 400 })
    }

    const { status } = await request.json()

    // Валидация статуса
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!status || typeof status !== 'string' || !validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Некорректный статус заказа' }, { status: 400 })
    }

    // Проверяем существование заказа
    const order = await db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as any;
    if (!order) {
      return NextResponse.json({ error: 'Заказ не найден' }, { status: 404 })
    }

    await db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, orderId)

    const { ip, userAgent } = getRequestInfo(request);
    logAdminAction('update_order_status', user.userId, {
      ip,
      userAgent,
      orderId,
      oldStatus: order.status,
      newStatus: status,
    });
  
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Order update error:', error)
    return NextResponse.json(
      { error: 'Ошибка при обновлении заказа' },
      { status: 500 }
    )
  }
}








