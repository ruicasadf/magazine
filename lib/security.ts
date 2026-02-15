// Security utilities: CSRF защита, валидация, санитизация

import crypto from 'crypto';

// CSRF токены
const csrfTokens = new Map<string, { token: string; expires: number }>();

// Очистка устаревших токенов каждые 10 минут
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of csrfTokens.entries()) {
    if (value.expires < now) {
      csrfTokens.delete(key);
    }
  }
}, 10 * 60 * 1000);

export function generateCSRFToken(sessionId: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  csrfTokens.set(sessionId, {
    token,
    expires: Date.now() + 60 * 60 * 1000, // 1 час
  });
  return token;
}

export function verifyCSRFToken(sessionId: string, token: string): boolean {
  const stored = csrfTokens.get(sessionId);
  if (!stored || stored.expires < Date.now()) {
    return false;
  }
  return stored.token === token;
}

// Валидация и санитизация данных
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') return '';
  
  // Удаляем потенциально опасные символы
  return input
    .trim()
    .replace(/[<>]/g, '') // Удаляем < и >
    .replace(/javascript:/gi, '') // Удаляем javascript:
    .replace(/on\w+=/gi, '') // Удаляем обработчики событий
    .slice(0, 10000); // Ограничение длины
}

export function sanitizeEmail(email: string): string | null {
  if (typeof email !== 'string') return null;
  
  const sanitized = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(sanitized)) {
    return null;
  }
  
  // Дополнительная проверка на XSS
  if (sanitized.includes('<') || sanitized.includes('>')) {
    return null;
  }
  
  return sanitized;
}

export function sanitizePhone(phone: string): string | null {
  if (typeof phone !== 'string') return null;
  
  // Удаляем все кроме цифр, +, пробелов, скобок и дефисов
  const cleaned = phone.replace(/[^\d+\s()\-]/g, '');
  
  if (cleaned.length < 10 || cleaned.length > 20) {
    return null;
  }
  
  return cleaned;
}

export function sanitizeNumber(input: any): number | null {
  const num = typeof input === 'number' ? input : parseFloat(input);
  
  if (isNaN(num) || !isFinite(num)) {
    return null;
  }
  
  return num;
}

export function sanitizeInteger(input: any): number | null {
  const num = sanitizeNumber(input);
  if (num === null) return null;
  
  const int = Math.floor(num);
  if (int < 0 || int > Number.MAX_SAFE_INTEGER) {
    return null;
  }
  
  return int;
}

// Валидация пароля
export function validatePassword(password: string): { valid: boolean; error?: string } {
  if (!password || typeof password !== 'string') {
    return { valid: false, error: 'Пароль обязателен' };
  }
  
  if (password.length < 8) {
    return { valid: false, error: 'Пароль должен содержать минимум 8 символов' };
  }
  
  if (password.length > 128) {
    return { valid: false, error: 'Пароль слишком длинный' };
  }
  
  // Проверка на наличие хотя бы одной буквы и одной цифры
  const hasLetter = /[a-zA-Zа-яА-Я]/.test(password);
  const hasNumber = /\d/.test(password);
  
  if (!hasLetter || !hasNumber) {
    return { valid: false, error: 'Пароль должен содержать буквы и цифры' };
  }
  
  return { valid: true };
}

// Валидация slug (для URL товаров и категорий)
export function validateSlug(slug: string): { valid: boolean; error?: string } {
  if (!slug || typeof slug !== 'string') {
    return { valid: false, error: 'Slug обязателен' };
  }
  
  const sanitized = slug.trim().toLowerCase();
  
  // Разрешаем только буквы, цифры, дефисы и подчеркивания
  if (!/^[a-z0-9_-]+$/.test(sanitized)) {
    return { valid: false, error: 'Slug может содержать только буквы, цифры, дефисы и подчеркивания' };
  }
  
  if (sanitized.length < 2) {
    return { valid: false, error: 'Slug должен содержать минимум 2 символа' };
  }
  
  if (sanitized.length > 255) {
    return { valid: false, error: 'Slug слишком длинный' };
  }
  
  return { valid: true };
}

// Валидация цены
export function validatePrice(price: any): { valid: boolean; error?: string; value?: number } {
  const num = sanitizeNumber(price);
  
  if (num === null) {
    return { valid: false, error: 'Цена должна быть числом' };
  }
  
  if (num < 0) {
    return { valid: false, error: 'Цена не может быть отрицательной' };
  }
  
  if (num > 999999999.99) {
    return { valid: false, error: 'Цена слишком большая' };
  }
  
  return { valid: true, value: num };
}

// Валидация количества (stock)
export function validateStock(stock: any): { valid: boolean; error?: string; value?: number } {
  const num = sanitizeInteger(stock);
  
  if (num === null) {
    return { valid: false, error: 'Количество должно быть целым числом' };
  }
  
  if (num < 0) {
    return { valid: false, error: 'Количество не может быть отрицательным' };
  }
  
  if (num > 999999) {
    return { valid: false, error: 'Количество слишком большое' };
  }
  
  return { valid: true, value: num };
}

// Валидация адреса
export function validateAddress(address: string): { valid: boolean; error?: string; value?: string } {
  if (!address || typeof address !== 'string') {
    return { valid: false, error: 'Адрес обязателен' };
  }
  
  const sanitized = sanitizeString(address);
  
  if (sanitized.length < 5) {
    return { valid: false, error: 'Адрес должен содержать минимум 5 символов' };
  }
  
  if (sanitized.length > 500) {
    return { valid: false, error: 'Адрес слишком длинный' };
  }
  
  return { valid: true, value: sanitized };
}

// Валидация почтового индекса
export function validatePostalCode(code: string): { valid: boolean; error?: string; value?: string } {
  if (!code || typeof code !== 'string') {
    return { valid: false, error: 'Почтовый индекс обязателен' };
  }
  
  const cleaned = code.trim().replace(/\s/g, '');
  
  // Российский почтовый индекс: 6 цифр
  if (!/^\d{6}$/.test(cleaned)) {
    return { valid: false, error: 'Почтовый индекс должен содержать 6 цифр' };
  }
  
  return { valid: true, value: cleaned };
}

// Security headers
export const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Для Next.js требуется unsafe-inline и unsafe-eval
    "style-src 'self' 'unsafe-inline'", // Для Next.js требуется unsafe-inline
    "img-src 'self' data: https: blob:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "upgrade-insecure-requests", // Автоматическое обновление HTTP на HTTPS
  ].join('; '),
};

