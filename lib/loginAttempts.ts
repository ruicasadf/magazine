// Отслеживание попыток входа для защиты от брутфорса

interface LoginAttempt {
  count: number;
  lastAttempt: number;
  blockedUntil?: number;
}

const loginAttempts = new Map<string, LoginAttempt>();

// Очистка старых записей каждые 30 минут
setInterval(() => {
  const now = Date.now();
  for (const [key, attempt] of loginAttempts.entries()) {
    // Удаляем записи старше 1 часа, если не заблокированы
    if (!attempt.blockedUntil && now - attempt.lastAttempt > 60 * 60 * 1000) {
      loginAttempts.delete(key);
    } else if (attempt.blockedUntil && attempt.blockedUntil < now) {
      // Разблокируем после истечения времени блокировки
      loginAttempts.delete(key);
    }
  }
}, 30 * 60 * 1000);

export interface LoginAttemptResult {
  allowed: boolean;
  remainingAttempts: number;
  blockedUntil?: number;
  message?: string;
}

const MAX_ATTEMPTS = 5; // Максимальное количество попыток
const BLOCK_DURATION = 30 * 60 * 1000; // 30 минут блокировки
const WINDOW_MS = 15 * 60 * 1000; // 15 минут окно для подсчета попыток

export function checkLoginAttempts(identifier: string): LoginAttemptResult {
  const now = Date.now();
  const attempt = loginAttempts.get(identifier);

  // Если нет записей, разрешаем
  if (!attempt) {
    return {
      allowed: true,
      remainingAttempts: MAX_ATTEMPTS,
    };
  }

  // Проверяем, не заблокирован ли пользователь
  if (attempt.blockedUntil && attempt.blockedUntil > now) {
    const minutesLeft = Math.ceil((attempt.blockedUntil - now) / (60 * 1000));
    return {
      allowed: false,
      remainingAttempts: 0,
      blockedUntil: attempt.blockedUntil,
      message: `Слишком много неудачных попыток входа. Попробуйте снова через ${minutesLeft} минут.`,
    };
  }

  // Если прошло больше WINDOW_MS, сбрасываем счетчик
  if (now - attempt.lastAttempt > WINDOW_MS) {
    loginAttempts.delete(identifier);
    return {
      allowed: true,
      remainingAttempts: MAX_ATTEMPTS,
    };
  }

  // Проверяем количество попыток
  if (attempt.count >= MAX_ATTEMPTS) {
    // Блокируем на BLOCK_DURATION
    attempt.blockedUntil = now + BLOCK_DURATION;
    loginAttempts.set(identifier, attempt);
    
    const minutesLeft = Math.ceil(BLOCK_DURATION / (60 * 1000));
    return {
      allowed: false,
      remainingAttempts: 0,
      blockedUntil: attempt.blockedUntil,
      message: `Слишком много неудачных попыток входа. Аккаунт заблокирован на ${minutesLeft} минут.`,
    };
  }

  return {
    allowed: true,
    remainingAttempts: MAX_ATTEMPTS - attempt.count,
  };
}

export function recordFailedLogin(identifier: string): void {
  const now = Date.now();
  const attempt = loginAttempts.get(identifier);

  if (!attempt) {
    loginAttempts.set(identifier, {
      count: 1,
      lastAttempt: now,
    });
  } else {
    // Если прошло больше WINDOW_MS, сбрасываем
    if (now - attempt.lastAttempt > WINDOW_MS) {
      loginAttempts.set(identifier, {
        count: 1,
        lastAttempt: now,
      });
    } else {
      attempt.count++;
      attempt.lastAttempt = now;
      loginAttempts.set(identifier, attempt);
    }
  }
}

export function recordSuccessfulLogin(identifier: string): void {
  // Удаляем запись при успешном входе
  loginAttempts.delete(identifier);
}

export function getClientIdentifier(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0] || realIp || 'unknown';
  const userAgent = request.headers.get('user-agent') || 'unknown';
  
  return `login:${ip}:${userAgent}`;
}

