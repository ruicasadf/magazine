import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { hashPassword, generateToken, generateRefreshToken } from '@/lib/auth'
import { sanitizeEmail, sanitizeString, sanitizePhone, validatePassword } from '@/lib/security'
import { apiRateLimit } from '@/lib/rateLimit'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await apiRateLimit(request);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Слишком много запросов. Попробуйте позже.' },
        { status: 429 }
      )
    }

    const { email, password, name, phone } = await request.json()

    // Валидация обязательных полей
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Все обязательные поля должны быть заполнены' },
        { status: 400 }
      )
    }

    // Валидация и санитизация email
    const sanitizedEmail = sanitizeEmail(email);
    if (!sanitizedEmail) {
      return NextResponse.json(
        { error: 'Некорректный формат email' },
        { status: 400 }
      )
    }

    // Валидация пароля
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      return NextResponse.json(
        { error: passwordValidation.error },
        { status: 400 }
      )
    }

    // Санитизация имени
    const sanitizedName = sanitizeString(name);
    if (!sanitizedName || sanitizedName.length < 2) {
      return NextResponse.json(
        { error: 'Имя должно содержать минимум 2 символа' },
        { status: 400 }
      )
    }

    // Санитизация телефона (если указан)
    const sanitizedPhone = phone ? sanitizePhone(phone) : null;
    if (phone && !sanitizedPhone) {
      return NextResponse.json(
        { error: 'Некорректный формат телефона' },
        { status: 400 }
      )
    }

    // Проверка существующего пользователя
    const existing = await db.prepare('SELECT id FROM users WHERE email = ?').get(sanitizedEmail)
    if (existing) {
      return NextResponse.json(
        { error: 'Пользователь с таким email уже существует' },
        { status: 400 }
      )
    }

    // Создание пользователя
    const hashedPassword = hashPassword(password)
    const result = await db.prepare('INSERT INTO users (email, password, name, phone) VALUES (?, ?, ?, ?)')
      .run(sanitizedEmail, hashedPassword, sanitizedName, sanitizedPhone)

    const tokenPayload = {
      userId: Number(result.lastInsertRowid),
      email: sanitizedEmail,
      role: 'user',
    };

    const token = generateToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    const response = NextResponse.json({
      success: true,
      user: { 
        id: result.lastInsertRowid, 
        email: sanitizedEmail, 
        name: sanitizedName, 
        phone: sanitizedPhone, 
        role: 'user' 
      },
    })

    response.cookies.set('token', token, {
      httpOnly: true, // Безопаснее использовать httpOnly
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 15, // 15 минут
      path: '/',
    })

    response.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 дней
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Ошибка при регистрации' },
      { status: 500 }
    )
  }
}

