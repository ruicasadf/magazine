// Библиотека для работы с двухфакторной аутентификацией (2FA)
// Использует TOTP (Time-based One-Time Password) стандарт

import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import crypto from 'crypto';

// Название сервиса для QR-кода
const SERVICE_NAME = 'Де-каспри';

/**
 * Генерирует секрет для 2FA
 */
export function generateSecret(email: string): { secret: string; otpauthUrl: string } {
  const secret = speakeasy.generateSecret({
    name: `${SERVICE_NAME} (${email})`,
    issuer: SERVICE_NAME,
    length: 32,
  });

  return {
    secret: secret.base32!,
    otpauthUrl: secret.otpauth_url!,
  };
}

/**
 * Генерирует QR-код в формате Data URL для отображения
 */
export async function generateQRCode(otpauthUrl: string): Promise<string> {
  try {
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl);
    return qrCodeDataUrl;
  } catch (error) {
    console.error('Ошибка генерации QR-кода:', error);
    throw new Error('Не удалось сгенерировать QR-код');
  }
}

/**
 * Проверяет код 2FA
 */
export function verifyToken(secret: string, token: string): boolean {
  try {
    return speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: token,
      window: 2, // Разрешаем отклонение в ±2 периода (60 секунд)
    });
  } catch (error) {
    console.error('Ошибка проверки токена 2FA:', error);
    return false;
  }
}

/**
 * Генерирует резервные коды для восстановления доступа
 */
export function generateBackupCodes(count: number = 10): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    // Генерируем 8-значный код
    const code = crypto.randomBytes(4).toString('hex').toUpperCase().slice(0, 8);
    codes.push(code);
  }
  return codes;
}

/**
 * Проверяет резервный код
 */
export function verifyBackupCode(backupCodesJson: string | null, code: string): {
  valid: boolean;
  remainingCodes: string[];
} {
  if (!backupCodesJson) {
    return { valid: false, remainingCodes: [] };
  }

  try {
    const codes = JSON.parse(backupCodesJson) as string[];
    const index = codes.findIndex(c => c.toUpperCase() === code.toUpperCase().trim());
    
    if (index === -1) {
      return { valid: false, remainingCodes: codes };
    }

    // Удаляем использованный код
    const remainingCodes = codes.filter((_, i) => i !== index);
    return { valid: true, remainingCodes };
  } catch (error) {
    console.error('Ошибка проверки резервного кода:', error);
    return { valid: false, remainingCodes: [] };
  }
}

/**
 * Форматирует резервные коды для отображения
 */
export function formatBackupCodes(codes: string[]): string {
  // Группируем по 4 кода в строке
  const lines: string[] = [];
  for (let i = 0; i < codes.length; i += 4) {
    lines.push(codes.slice(i, i + 4).join('  '));
  }
  return lines.join('\n');
}

