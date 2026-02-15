import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { requireCSRF } from '@/lib/csrf'
import { 
  sanitizeString, 
  sanitizeNumber, 
  sanitizeInteger,
  validateSlug, 
  validatePrice, 
  validateStock 
} from '@/lib/security'
import { apiRateLimit } from '@/lib/rateLimit'
import { logSecurityEvent, getRequestInfo, logAdminAction } from '@/lib/logger'

export async function GET(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  const user = getAuthUser(request)
  
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Доступ запрещен' }, { status: 403 })
  }

  const productId = sanitizeInteger(params.productId);
  if (!productId) {
    return NextResponse.json({ error: 'Некорректный ID товара' }, { status: 400 })
  }

  const product = await db.prepare('SELECT * FROM products WHERE id = ?').get(productId) as any
  if (!product) {
    return NextResponse.json({ error: 'Товар не найден' }, { status: 404 })
  }

  return NextResponse.json({ product })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    // Rate limiting
    const rateLimitResult = await apiRateLimit(request);
    if (!rateLimitResult.allowed) {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('rate_limit_exceeded', 'warning', 'Rate limit exceeded for product deletion', {
        ip,
        userAgent,
        path: '/api/admin/products/[productId]',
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
      logSecurityEvent('csrf_failed', 'warning', 'CSRF token validation failed for product deletion', {
        ip,
        userAgent,
        path: '/api/admin/products/[productId]',
      });
      return NextResponse.json(
        { error: csrfCheck.error },
        { status: 403 }
      );
    }

    const user = getAuthUser(request)

    if (!user || user.role !== 'admin') {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('unauthorized_access', 'error', 'Unauthorized access attempt to delete product', {
        ip,
        userAgent,
        userId: user?.userId,
        path: '/api/admin/products/[productId]',
      });
      return NextResponse.json({ error: 'Доступ запрещен' }, { status: 403 })
    }

    const productId = sanitizeInteger(params.productId);
    if (!productId) {
      return NextResponse.json({ error: 'Некорректный ID товара' }, { status: 400 })
    }

    // Удаляем позиции заказа, связанные с товаром
    await db.prepare('DELETE FROM order_items WHERE product_id = ?').run(productId)

    // Удаляем сам товар
    await db.prepare('DELETE FROM products WHERE id = ?').run(productId)

    const { ip, userAgent } = getRequestInfo(request);
    logAdminAction('delete_product', user.userId, {
      ip,
      userAgent,
      productId,
    });

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Product delete error:', error)
    return NextResponse.json(
      { error: 'Ошибка при удалении товара' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    // Rate limiting
    const rateLimitResult = await apiRateLimit(request);
    if (!rateLimitResult.allowed) {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('rate_limit_exceeded', 'warning', 'Rate limit exceeded for product update', {
        ip,
        userAgent,
        path: '/api/admin/products/[productId]',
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
      logSecurityEvent('csrf_failed', 'warning', 'CSRF token validation failed for product update', {
        ip,
        userAgent,
        path: '/api/admin/products/[productId]',
      });
      return NextResponse.json(
        { error: csrfCheck.error },
        { status: 403 }
      );
    }

    const user = getAuthUser(request)
    
    if (!user || user.role !== 'admin') {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('unauthorized_access', 'error', 'Unauthorized access attempt to update product', {
        ip,
        userAgent,
        userId: user?.userId,
        path: '/api/admin/products/[productId]',
      });
      return NextResponse.json({ error: 'Доступ запрещен' }, { status: 403 })
    }

    const productId = sanitizeInteger(params.productId);
    if (!productId) {
      return NextResponse.json({ error: 'Некорректный ID товара' }, { status: 400 })
    }

    const body = await request.json()
    const {
      name,
      slug,
      description,
      price,
      old_price,
      category_id,
      brand,
      images,
      stock,
      is_new,
      is_sale,
    } = body

    // Валидация обязательных полей
    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Название товара обязательно' }, { status: 400 })
    }

    const sanitizedName = sanitizeString(name);
    if (!sanitizedName || sanitizedName.length < 2) {
      return NextResponse.json({ error: 'Название должно содержать минимум 2 символа' }, { status: 400 })
    }

    // Валидация slug
    if (!slug || typeof slug !== 'string') {
      return NextResponse.json({ error: 'Slug обязателен' }, { status: 400 })
    }

    const slugValidation = validateSlug(slug);
    if (!slugValidation.valid) {
      return NextResponse.json({ error: slugValidation.error }, { status: 400 })
    }

    // Проверка уникальности slug (кроме текущего товара)
    const existing = await db.prepare('SELECT id FROM products WHERE slug = ? AND id != ?').get(slug, productId)
    if (existing) {
      return NextResponse.json({ error: 'Товар с таким URL уже существует' }, { status: 400 })
    }

    // Валидация цены
    const priceValidation = validatePrice(price);
    if (!priceValidation.valid) {
      return NextResponse.json({ error: priceValidation.error }, { status: 400 })
    }

    // Валидация старой цены
    let sanitizedOldPrice = null;
    if (old_price !== null && old_price !== undefined) {
      const oldPriceValidation = validatePrice(old_price);
      if (!oldPriceValidation.valid) {
        return NextResponse.json({ error: `Старая цена: ${oldPriceValidation.error}` }, { status: 400 })
      }
      sanitizedOldPrice = oldPriceValidation.value!;
      if (sanitizedOldPrice <= priceValidation.value!) {
        return NextResponse.json({ error: 'Старая цена должна быть больше текущей' }, { status: 400 })
      }
    }

    // Валидация категории
    let sanitizedCategoryId = null;
    if (category_id !== null && category_id !== undefined) {
      const categoryId = sanitizeInteger(category_id);
      if (!categoryId || categoryId <= 0) {
        return NextResponse.json({ error: 'Некорректный ID категории' }, { status: 400 })
      }
      sanitizedCategoryId = categoryId;
    }

    // Валидация количества на складе
    const stockValidation = validateStock(stock);
    if (!stockValidation.valid) {
      return NextResponse.json({ error: stockValidation.error }, { status: 400 })
    }

    // Санитизация остальных полей
    const sanitizedDescription = description ? sanitizeString(description) : null;
    if (sanitizedDescription && sanitizedDescription.length > 10000) {
      return NextResponse.json({ error: 'Описание слишком длинное' }, { status: 400 })
    }

    const sanitizedBrand = brand ? sanitizeString(brand) : null;

    let sanitizedImages = null;
    if (images) {
      if (typeof images === 'string') {
        try {
          const parsed = JSON.parse(images);
          sanitizedImages = Array.isArray(parsed) ? JSON.stringify(parsed) : JSON.stringify([images]);
        } catch {
          sanitizedImages = JSON.stringify([images]);
        }
      } else if (Array.isArray(images)) {
        sanitizedImages = JSON.stringify(images);
      }
    }

    await db.prepare(`
      UPDATE products SET
        name = ?, slug = ?, description = ?, price = ?, old_price = ?,
        category_id = ?, brand = ?, images = ?, stock = ?, is_new = ?, is_sale = ?
      WHERE id = ?
    `).run(
      sanitizedName,
      slug,
      sanitizedDescription,
      priceValidation.value,
      sanitizedOldPrice,
      sanitizedCategoryId,
      sanitizedBrand,
      sanitizedImages,
      stockValidation.value,
      Boolean(is_new),
      Boolean(is_sale),
      productId
    )

    const { ip, userAgent } = getRequestInfo(request);
    logAdminAction('update_product', user.userId, {
      ip,
      userAgent,
      productId,
      productName: sanitizedName,
    });

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Product update error:', error)
    return NextResponse.json(
      { error: 'Ошибка при обновлении товара' },
      { status: 500 }
    )
  }
}
