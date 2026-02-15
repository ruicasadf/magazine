import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { sanitizeEmail } from '@/lib/security';
import { generatePasswordResetToken } from '@/lib/passwordReset';
import { sendPasswordResetEmail } from '@/lib/email';
import { apiRateLimit } from '@/lib/rateLimit';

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

    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { error: 'Email обязателен' },
        { status: 400 }
      );
    }

    // Валидация и санитизация email
    const sanitizedEmail = sanitizeEmail(email);
    if (!sanitizedEmail) {
      // Не раскрываем, существует ли пользователь (security best practice)
      return NextResponse.json({
        success: true,
        message: 'Если пользователь с таким email существует, на него будет отправлена инструкция по восстановлению пароля.',
      });
    }

    // Ищем пользователя
    const user = await db.prepare('SELECT * FROM users WHERE email = ?').get(sanitizedEmail) as any;

    // Не раскрываем, существует ли пользователь (security best practice)
    // Всегда возвращаем успешный ответ, даже если пользователь не найден
    if (user) {
      // Генерируем токен для восстановления
      const resetToken = generatePasswordResetToken(user.id);

      // Отправляем email
      await sendPasswordResetEmail(sanitizedEmail, resetToken, user.name);

      // Логируем запрос (в production можно отправлять в систему логирования)
      console.log(`Password reset requested for user: ${sanitizedEmail}`);
    }

    // Всегда возвращаем одинаковый ответ для безопасности
    return NextResponse.json({
      success: true,
      message: 'Если пользователь с таким email существует, на него будет отправлена инструкция по восстановлению пароля.',
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    // Не раскрываем детали ошибки
    return NextResponse.json(
      { error: 'Ошибка при обработке запроса' },
      { status: 500 }
    );
  }
}

