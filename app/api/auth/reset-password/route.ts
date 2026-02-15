import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { hashPassword } from '@/lib/auth';
import { verifyPasswordResetToken, markTokenAsUsed } from '@/lib/passwordReset';
import { validatePassword } from '@/lib/security';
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

    const { token, newPassword } = await request.json();

    if (!token || !newPassword) {
      return NextResponse.json(
        { error: 'Токен и новый пароль обязательны' },
        { status: 400 }
      );
    }

    // Валидация пароля
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.valid) {
      return NextResponse.json(
        { error: passwordValidation.error },
        { status: 400 }
      );
    }

    // Проверяем токен
    const tokenVerification = verifyPasswordResetToken(token);
    if (!tokenVerification.valid || !tokenVerification.userId) {
      return NextResponse.json(
        { error: 'Недействительный или истекший токен восстановления пароля' },
        { status: 400 }
      );
    }

    // Обновляем пароль
    const hashedPassword = hashPassword(newPassword);
    await db.prepare('UPDATE users SET password = ? WHERE id = ?')
      .run(hashedPassword, tokenVerification.userId);

    // Помечаем токен как использованный
    markTokenAsUsed(token);

    // Логируем изменение пароля
    console.log(`Password reset completed for user ID: ${tokenVerification.userId}`);

    return NextResponse.json({
      success: true,
      message: 'Пароль успешно изменен. Теперь вы можете войти с новым паролем.',
    });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json(
      { error: 'Ошибка при сбросе пароля' },
      { status: 500 }
    );
  }
}

