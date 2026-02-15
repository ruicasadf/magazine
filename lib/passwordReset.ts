// Управление токенами для восстановления пароля

import crypto from 'crypto';
import db from '@/lib/db';

interface PasswordResetToken {
  userId: number;
  token: string;
  expires: number;
  used: boolean;
}

const resetTokens = new Map<string, PasswordResetToken>();

// Очистка устаревших токенов каждые 10 минут
setInterval(() => {
  const now = Date.now();
  for (const [token, data] of resetTokens.entries()) {
    if (data.expires < now || data.used) {
      resetTokens.delete(token);
    }
  }
}, 10 * 60 * 1000);

export function generatePasswordResetToken(userId: number): string {
  const token = crypto.randomBytes(32).toString('hex');
  resetTokens.set(token, {
    userId,
    token,
    expires: Date.now() + 60 * 60 * 1000, // 1 час
    used: false,
  });
  return token;
}

export function verifyPasswordResetToken(token: string): { valid: boolean; userId?: number } {
  const data = resetTokens.get(token);
  
  if (!data) {
    return { valid: false };
  }
  
  if (data.expires < Date.now()) {
    resetTokens.delete(token);
    return { valid: false };
  }
  
  if (data.used) {
    return { valid: false };
  }
  
  return { valid: true, userId: data.userId };
}

export function markTokenAsUsed(token: string): void {
  const data = resetTokens.get(token);
  if (data) {
    data.used = true;
    resetTokens.set(token, data);
  }
}

