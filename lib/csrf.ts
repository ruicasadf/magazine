// CSRF защита для API endpoints
// Используется для защиты от межсайтовых подделок запросов

import { NextRequest } from 'next/server';
import { generateCSRFToken, verifyCSRFToken } from './security';

// Получаем или создаем CSRF токен для сессии
export function getOrCreateCSRFToken(request: NextRequest): string {
  // Используем комбинацию IP и User-Agent как идентификатор сессии
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0] || realIp || 'unknown';
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const sessionId = `csrf:${ip}:${userAgent}`;

  // Пытаемся получить токен из заголовка
  const existingToken = request.headers.get('x-csrf-token');
  if (existingToken && verifyCSRFToken(sessionId, existingToken)) {
    return existingToken;
  }

  // Создаем новый токен
  return generateCSRFToken(sessionId);
}

// Проверяет CSRF токен в запросе (устаревшая функция, используйте requireCSRF)
// Оставлена для обратной совместимости, но не рекомендуется к использованию
export async function verifyCSRF(request: NextRequest): Promise<boolean> {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0] || realIp || 'unknown';
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const sessionId = `csrf:${ip}:${userAgent}`;

  let token = request.headers.get('x-csrf-token');
  
  if (!token) {
    try {
      const clonedRequest = request.clone();
      const body = await clonedRequest.json().catch(() => ({}));
      token = (body as any)?._csrf;
    } catch {
      // Игнорируем ошибки парсинга
    }
  }

  if (!token) {
    return false;
  }

  return verifyCSRFToken(sessionId, token);
}

// Middleware для проверки CSRF (для использования в API routes)
export async function requireCSRF(request: NextRequest): Promise<{ valid: boolean; error?: string }> {
  // Для GET запросов CSRF не требуется
  if (request.method === 'GET' || request.method === 'HEAD' || request.method === 'OPTIONS') {
    return { valid: true };
  }

  // Проверяем CSRF токен
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0] || realIp || 'unknown';
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const sessionId = `csrf:${ip}:${userAgent}`;

  // Пытаемся получить токен из заголовка или тела запроса
  let token = request.headers.get('x-csrf-token');
  
  if (!token) {
    try {
      // Клонируем запрос для чтения тела без его потребления
      const clonedRequest = request.clone();
      const body = await clonedRequest.json().catch(() => ({}));
      token = (body as any)?._csrf;
    } catch {
      // Игнорируем ошибки парсинга
    }
  }

  if (!token) {
    return { 
      valid: false, 
      error: 'CSRF токен не найден. Пожалуйста, обновите страницу и попробуйте снова.' 
    };
  }

  if (!verifyCSRFToken(sessionId, token)) {
    return { 
      valid: false, 
      error: 'Недействительный CSRF токен. Пожалуйста, обновите страницу и попробуйте снова.' 
    };
  }

  return { valid: true };
}

