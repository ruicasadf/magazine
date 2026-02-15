import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getAuthUser } from '@/lib/auth';
import { generateSecret, generateQRCode, verifyToken, generateBackupCodes } from '@/lib/twoFactor';
import { apiRateLimit } from '@/lib/rateLimit';

// Генерация секрета и QR-кода для настройки 2FA
export async function GET(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Доступ запрещен' },
        { status: 403 }
      );
    }

    // Генерируем новый секрет
    const { secret, otpauthUrl } = generateSecret(user.email);
    
    // Генерируем QR-код
    const qrCode = await generateQRCode(otpauthUrl);

    // Сохраняем секрет временно (пользователь должен подтвердить настройку)
    // В реальном приложении можно использовать сессию или временное хранилище
    // Здесь просто возвращаем секрет, который будет подтвержден в следующем запросе

    return NextResponse.json({
      success: true,
      secret,
      qrCode,
      manualEntryKey: secret, // Для ручного ввода
    });
  } catch (error) {
    console.error('2FA setup error:', error);
    return NextResponse.json(
      { error: 'Ошибка при настройке 2FA' },
      { status: 500 }
    );
  }
}

// Подтверждение настройки 2FA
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

    const { secret, code } = await request.json();

    if (!secret || !code) {
      return NextResponse.json(
        { error: 'Секрет и код обязательны' },
        { status: 400 }
      );
    }

    // Проверяем код
    const isValid = verifyToken(secret, String(code).trim());
    
    if (!isValid) {
      return NextResponse.json(
        { error: 'Неверный код. Проверьте правильность ввода.' },
        { status: 400 }
      );
    }

    // Генерируем резервные коды
    const backupCodes = generateBackupCodes(10);

    // Сохраняем настройки 2FA
    await db.prepare(`
      UPDATE users 
      SET two_factor_enabled = true, 
          two_factor_secret = ?,
          two_factor_backup_codes = ?
      WHERE id = ?
    `).run(
      secret,
      JSON.stringify(backupCodes),
      user.userId
    );

    return NextResponse.json({
      success: true,
      message: 'Двухфакторная аутентификация успешно настроена',
      backupCodes, // Важно: показать пользователю резервные коды
    });
  } catch (error) {
    console.error('2FA confirmation error:', error);
    return NextResponse.json(
      { error: 'Ошибка при подтверждении настройки 2FA' },
      { status: 500 }
    );
  }
}

