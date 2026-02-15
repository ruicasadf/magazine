import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getAuthUser } from '@/lib/auth'
import { requireCSRF } from '@/lib/csrf'
import { sanitizeString, validateSlug } from '@/lib/security'
import { apiRateLimit } from '@/lib/rateLimit'
import { logSecurityEvent, getRequestInfo, logAdminAction } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await apiRateLimit(request);
    if (!rateLimitResult.allowed) {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('rate_limit_exceeded', 'warning', 'Rate limit exceeded for category creation', {
        ip,
        userAgent,
        path: '/api/admin/categories',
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
      logSecurityEvent('csrf_failed', 'warning', 'CSRF token validation failed for category creation', {
        ip,
        userAgent,
        path: '/api/admin/categories',
      });
      return NextResponse.json(
        { error: csrfCheck.error },
        { status: 403 }
      );
    }

    const user = getAuthUser(request)
    
    if (!user || user.role !== 'admin') {
      const { ip, userAgent } = getRequestInfo(request);
      logSecurityEvent('unauthorized_access', 'error', 'Unauthorized access attempt to create category', {
        ip,
        userAgent,
        userId: user?.userId,
        path: '/api/admin/categories',
      });
      return NextResponse.json({ error: 'Доступ запрещен' }, { status: 403 })
    }

    const { name, slug, description } = await request.json()

    // Валидация обязательных полей
    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Название категории обязательно' }, { status: 400 })
    }

    // Валидация и санитизация названия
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

    // Проверка уникальности slug
    const existing = await db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug)
    if (existing) {
      return NextResponse.json({ error: 'Категория с таким URL уже существует' }, { status: 400 })
    }

    // Санитизация описания
    const sanitizedDescription = description ? sanitizeString(description) : null;
    if (sanitizedDescription && sanitizedDescription.length > 5000) {
      return NextResponse.json({ error: 'Описание слишком длинное (максимум 5000 символов)' }, { status: 400 })
    }

    const { ip, userAgent } = getRequestInfo(request);

    const result = await db.prepare('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)').run(
      sanitizedName,
      slug,
      sanitizedDescription
    )

    // Логирование действия администратора
    logAdminAction('create_category', user.userId, {
      ip,
      userAgent,
      categoryId: result.lastInsertRowid,
      categoryName: sanitizedName,
    });

    return NextResponse.json({
      success: true,
      category: { id: Number(result.lastInsertRowid) },
    })
  } catch (error) {
    console.error('Category creation error:', error)
    return NextResponse.json(
      { error: 'Ошибка при создании категории' },
      { status: 500 }
    )
  }
}








