import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { apiRateLimit } from '@/lib/rateLimit';
import { verifyToken, verifyBackupCode } from '@/lib/twoFactor';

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

    const user = getAuthUser(request);
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Доступ запрещен' },
        { status: 403 }
      );
    }

    const { code } = await request.json();

    // Получаем пользователя с данными 2FA
    const userData = await db.prepare('SELECT * FROM users WHERE id = ?').get(user.userId) as any;

    if (!userData.two_factor_enabled) {
      return NextResponse.json(
        { error: 'Двухфакторная аутентификация не включена' },
        { status: 400 }
      );
    }

    // Для отключения требуем подтверждение кодом 2FA
    if (code) {
      const codeStr = String(code).trim().replace(/\s/g, '');
      let isValid = false;

      // Проверяем TOTP код
      if (codeStr.length === 6 && userData.two_factor_secret) {
        isValid = verifyToken(userData.two_factor_secret, codeStr);
      }

      // Проверяем резервный код
      if (!isValid && userData.two_factor_backup_codes) {
        const backupCheck = verifyBackupCode(userData.two_factor_backup_codes, codeStr);
        if (backupCheck.valid) {
          isValid = true;
        }
      }

      if (!isValid) {
        return NextResponse.json(
          { error: 'Неверный код подтверждения' },
          { status: 401 }
        );
      }
    } else {
      return NextResponse.json(
        { error: 'Требуется код подтверждения для отключения 2FA' },
        { status: 400 }
      );
    }

    // Отключаем 2FA
    await db.prepare(`
      UPDATE users 
      SET two_factor_enabled = false, 
          two_factor_secret = NULL,
          two_factor_backup_codes = NULL
      WHERE id = ?
    `).run(user.userId);

    return NextResponse.json({
      success: true,
      message: 'Двухфакторная аутентификация отключена',
    });
  } catch (error) {
    console.error('2FA disable error:', error);
    return NextResponse.json(
      { error: 'Ошибка при отключении 2FA' },
      { status: 500 }
    );
  }
}

