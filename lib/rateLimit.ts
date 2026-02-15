// Rate limiting для API endpoints
// Защита от брутфорса и злоупотреблений

import { NextRequest } from 'next/server';

interface RateLimitEntry {
  count: number;
  resetTime: number;
  firstRequest: number;
}

// Хранилище для rate limiting (в production лучше использовать Redis)
const rateLimitStore = new Map<string, RateLimitEntry>();

// Очистка старых записей каждые 5 минут
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: number;
}

// Получение идентификатора клиента
function getClientIdentifier(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0] || realIp || 'unknown';
  const userAgent = request.headers.get('user-agent') || 'unknown';
  return `${ip}:${userAgent}`;
}

// Rate limiting для аутентификации (строгий)
export async function authRateLimit(request: NextRequest): Promise<RateLimitResult> {
  const identifier = getClientIdentifier(request);
  const key = `auth:${identifier}`;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 минут
  const maxRequests = 5; // Максимум 5 запросов

  const entry = rateLimitStore.get(key);

  if (!entry || entry.resetTime < now) {
    // Создаем новую запись
    rateLimitStore.set(key, {
      count: 1,
      resetTime: now + windowMs,
      firstRequest: now,
    });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetTime: now + windowMs,
    };
  }

  // Проверяем лимит
  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: entry.resetTime,
    };
  }

  // Увеличиваем счетчик
  entry.count++;
  rateLimitStore.set(key, entry);

  return {
    allowed: true,
    remaining: maxRequests - entry.count,
    resetTime: entry.resetTime,
  };
}

// Rate limiting для обычных API endpoints
export async function apiRateLimit(request: NextRequest): Promise<RateLimitResult> {
  const identifier = getClientIdentifier(request);
  const key = `api:${identifier}`;
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 минута
  const maxRequests = 100; // Максимум 100 запросов в минуту

  const entry = rateLimitStore.get(key);

  if (!entry || entry.resetTime < now) {
    // Создаем новую запись
    rateLimitStore.set(key, {
      count: 1,
      resetTime: now + windowMs,
      firstRequest: now,
    });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetTime: now + windowMs,
    };
  }

  // Проверяем лимит
  if (entry.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: entry.resetTime,
    };
  }

  // Увеличиваем счетчик
  entry.count++;
  rateLimitStore.set(key, entry);

  return {
    allowed: true,
    remaining: maxRequests - entry.count,
    resetTime: entry.resetTime,
  };
}










