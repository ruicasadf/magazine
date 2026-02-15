import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { comparePassword, generateToken, generateRefreshToken } from '@/lib/auth'
import { authRateLimit } from '@/lib/rateLimit'
import { 
  checkLoginAttempts, 
  recordFailedLogin, 
  recordSuccessfulLogin,
  getClientIdentifier 
} from '@/lib/loginAttempts'
import { sanitizeEmail } from '@/lib/security'
import { logFailedLogin, logSuccessfulLogin, getRequestInfo, logRateLimitExceeded } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await authRateLimit(request);
    if (!rateLimitResult.allowed) {
      const { ip, userAgent } = getRequestInfo(request);
      logRateLimitExceeded('/api/auth/login', ip, userAgent);
      return NextResponse.json(
        { 
          error: 'Слишком много запросов. Попробуйте позже.',
          retryAfter: Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)
        },
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
            'X-RateLimit-Limit': '5',
            'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
            'X-RateLimit-Reset': new Date(rateLimitResult.resetTime).toISOString(),
          }
        }
      )
    }

    const { email, password } = await request.json()

    // Валидация и санитизация
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email и пароль обязательны' },
        { status: 400 }
      )
    }

    const sanitizedEmail = sanitizeEmail(email);
    if (!sanitizedEmail) {
      return NextResponse.json(
        { error: 'Некорректный формат email' },
        { status: 400 }
      )
    }

    // Проверка попыток входа
    const clientId = getClientIdentifier(request);
    const attemptCheck = checkLoginAttempts(clientId);
    
    if (!attemptCheck.allowed) {
      return NextResponse.json(
        { 
          error: attemptCheck.message || 'Слишком много неудачных попыток входа',
          blockedUntil: attemptCheck.blockedUntil,
        },
        { status: 429 }
      )
    }

    const user = await db.prepare('SELECT * FROM users WHERE email = ?').get(sanitizedEmail) as any
    
    if (!user || !comparePassword(password, user.password)) {
      // Записываем неудачную попытку
      recordFailedLogin(clientId);
      
      // Логируем попытку
      const { ip, userAgent } = getRequestInfo(request);
      logFailedLogin(sanitizedEmail, ip, userAgent);
      
      return NextResponse.json(
        { 
          error: 'Неверный email или пароль',
          remainingAttempts: attemptCheck.remainingAttempts - 1,
        },
        { status: 401 }
      )
    }

    // Проверяем, включен ли 2FA (только для администраторов)
    if (user.role === 'admin' && user.two_factor_enabled) {
      // Требуем код 2FA - возвращаем специальный ответ
      return NextResponse.json({
        success: false,
        requiresTwoFactor: true,
        message: 'Требуется код двухфакторной аутентификации',
        tempToken: Buffer.from(`${user.id}:${Date.now()}`).toString('base64'), // Временный токен для следующего шага
      }, { status: 200 });
    }

    // Успешный вход - очищаем попытки
    recordSuccessfulLogin(clientId);

    // Логируем успешный вход
    const { ip, userAgent } = getRequestInfo(request);
    logSuccessfulLogin(user.id, user.email, ip, userAgent);

    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const token = generateToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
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
  } catch (error: any) {
    console.error('Login error:', error)
    // Более детальная информация об ошибке для отладки
    if (error.code === 'ECONNREFUSED') {
      return NextResponse.json(
        { error: 'Ошибка подключения к базе данных. Проверьте настройки PostgreSQL.' },
        { status: 500 }
      )
    }
    if (error.code === '3D000') {
      return NextResponse.json(
        { error: 'База данных не найдена. Создайте базу данных "dekaspri".' },
        { status: 500 }
      )
    }
    if (error.code === '42P01') {
      return NextResponse.json(
        { error: 'Таблицы не созданы. Выполните schema.sql.' },
        { status: 500 }
      )
    }
    return NextResponse.json(
      { error: 'Ошибка при входе', details: process.env.NODE_ENV === 'development' ? error.message : undefined },
      { status: 500 }
    )
  }
}

