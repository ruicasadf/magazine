import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { comparePassword, generateToken, generateRefreshToken } from '@/lib/auth';
import { verifyToken, verifyBackupCode } from '@/lib/twoFactor';
import { apiRateLimit } from '@/lib/rateLimit';
import { recordSuccessfulLogin, getClientIdentifier } from '@/lib/loginAttempts';

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await apiRateLimit(request);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Слишком много запросов. Попробуйте позже.' },
        { status: 429 }
      );
    }

    const { email, password, code, tempToken } = await request.json();

    if (!email || !password || !code) {
      return NextResponse.json(
        { error: 'Email, пароль и код обязательны' },
        { status: 400 }
      );
    }

    // Получаем пользователя
    const user = await db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    
    if (!user || !comparePassword(password, user.password)) {
      return NextResponse.json(
        { error: 'Неверный email или пароль' },
        { status: 401 }
      );
    }

    // Проверяем, что 2FA включен
    if (!user.two_factor_enabled || !user.two_factor_secret) {
      return NextResponse.json(
        { error: 'Двухфакторная аутентификация не настроена' },
        { status: 400 }
      );
    }

    // Проверяем код 2FA
    const codeStr = String(code).trim().replace(/\s/g, '');
    let isValid = false;

    // Сначала проверяем TOTP код
    if (codeStr.length === 6) {
      isValid = verifyToken(user.two_factor_secret, codeStr);
    }

    // Если TOTP не прошел, проверяем резервный код
    if (!isValid && user.two_factor_backup_codes) {
      const backupCheck = verifyBackupCode(user.two_factor_backup_codes, codeStr);
      if (backupCheck.valid) {
        isValid = true;
        // Обновляем список резервных кодов (удаляем использованный)
        await db.prepare('UPDATE users SET two_factor_backup_codes = ? WHERE id = ?').run(
          JSON.stringify(backupCheck.remainingCodes),
          user.id
        );
      }
    }

    if (!isValid) {
      return NextResponse.json(
        { error: 'Неверный код двухфакторной аутентификации' },
        { status: 401 }
      );
    }

    // Успешная проверка - очищаем попытки входа
    const clientId = getClientIdentifier(request);
    recordSuccessfulLogin(clientId);

    // Генерируем токены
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
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 15, // 15 минут
      path: '/',
    });

    response.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 дней
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('2FA verification error:', error);
    return NextResponse.json(
      { error: 'Ошибка при проверке кода' },
      { status: 500 }
    );
  }
}

