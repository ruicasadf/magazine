import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { requireCSRF } from '@/lib/csrf'
import { sanitizeString, sanitizeInteger, validateSlug } from '@/lib/security'
import { apiRateLimit } from '@/lib/rateLimit'
import { logSecurityEvent, getRequestInfo, logAdminAction } from '@/lib/logger'

export async function DELETE(
  request: NextRequest,
  { params }: { params: { categoryId: string } }
) {
  try {
    // Rate limiting
    const rateLimitResult = await apiRateLimit(request);
    if (!rateLimitResult.allowed) {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('rate_limit_exceeded', 'warning', 'Rate limit exceeded for category deletion', {
        ip,
        userAgent,
        path: '/api/admin/categories/[categoryId]',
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
      logSecurityEvent('csrf_failed', 'warning', 'CSRF token validation failed for category deletion', {
        ip,
        userAgent,
        path: '/api/admin/categories/[categoryId]',
      });
      return NextResponse.json(
        { error: csrfCheck.error },
        { status: 403 }
      );
    }

    const user = getAuthUser(request)
    
    if (!user || user.role !== 'admin') {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('unauthorized_access', 'error', 'Unauthorized access attempt to delete category', {
        ip,
        userAgent,
        userId: user?.userId,
        path: '/api/admin/categories/[categoryId]',
      });
      return NextResponse.json({ error: 'Доступ запрещен' }, { status: 403 })
    }

    const categoryId = sanitizeInteger(params.categoryId);
    if (!categoryId) {
      return NextResponse.json({ error: 'Некорректный ID категории' }, { status: 400 })
    }

    await db.prepare('DELETE FROM categories WHERE id = ?').run(categoryId)

    const { ip, userAgent } = getRequestInfo(request);
    logAdminAction('delete_category', user.userId, {
      ip,
      userAgent,
      categoryId,
    });

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Category delete error:', error)
    return NextResponse.json(
      { error: 'Ошибка при удалении категории' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { categoryId: string } }
) {
  try {
    // Rate limiting
    const rateLimitResult = await apiRateLimit(request);
    if (!rateLimitResult.allowed) {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('rate_limit_exceeded', 'warning', 'Rate limit exceeded for category update', {
        ip,
        userAgent,
        path: '/api/admin/categories/[categoryId]',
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
      logSecurityEvent('csrf_failed', 'warning', 'CSRF token validation failed for category update', {
        ip,
        userAgent,
        path: '/api/admin/categories/[categoryId]',
      });
      return NextResponse.json(
        { error: csrfCheck.error },
        { status: 403 }
      );
    }

    const user = getAuthUser(request)
    
    if (!user || user.role !== 'admin') {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('unauthorized_access', 'error', 'Unauthorized access attempt to update category', {
        ip,
        userAgent,
        userId: user?.userId,
        path: '/api/admin/categories/[categoryId]',
      });
      return NextResponse.json({ error: 'Доступ запрещен' }, { status: 403 })
    }

    const categoryId = sanitizeInteger(params.categoryId);
    if (!categoryId) {
      return NextResponse.json({ error: 'Некорректный ID категории' }, { status: 400 })
    }

    const { name, slug, description } = await request.json()

    // Валидация обязательных полей
    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Название категории обязательно' }, { status: 400 })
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

    // Проверка уникальности slug (кроме текущей категории)
    const existing = await db.prepare('SELECT id FROM categories WHERE slug = ? AND id != ?').get(slug, categoryId)
    if (existing) {
      return NextResponse.json({ error: 'Категория с таким URL уже существует' }, { status: 400 })
    }

    // Санитизация описания
    const sanitizedDescription = description ? sanitizeString(description) : null;
    if (sanitizedDescription && sanitizedDescription.length > 5000) {
      return NextResponse.json({ error: 'Описание слишком длинное (максимум 5000 символов)' }, { status: 400 })
    }

    await db.prepare('UPDATE categories SET name = ?, slug = ?, description = ? WHERE id = ?').run(
      sanitizedName,
      slug,
      sanitizedDescription,
      categoryId
    )

    const { ip, userAgent } = getRequestInfo(request);
    logAdminAction('update_category', user.userId, {
      ip,
      userAgent,
      categoryId,
      categoryName: sanitizedName,
    });

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Category update error:', error)
    return NextResponse.json(
      { error: 'Ошибка при обновлении категории' },
      { status: 500 }
    )
  }
}








