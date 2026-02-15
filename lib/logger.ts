// Система логирования подозрительной активности и событий безопасности

interface SecurityLogEntry {
  timestamp: string;
  type: string;
  level: 'info' | 'warning' | 'error' | 'critical';
  message: string;
  details?: any;
  ip?: string;
  userAgent?: string;
  userId?: number;
  path?: string;
  method?: string;
}

// Типы событий безопасности
export type SecurityEventType =
  | 'failed_login'
  | 'successful_login'
  | 'suspicious_request'
  | 'rate_limit_exceeded'
  | 'csrf_failed'
  | 'unauthorized_access'
  | 'data_modification'
  | 'payment_attempt'
  | 'password_reset'
  | 'admin_action';

// Хранилище логов (в production лучше использовать внешний сервис)
const securityLogs: SecurityLogEntry[] = [];
const MAX_LOGS = 1000; // Максимальное количество логов в памяти

// Очистка старых логов
setInterval(() => {
  if (securityLogs.length > MAX_LOGS) {
    securityLogs.splice(0, securityLogs.length - MAX_LOGS);
  }
}, 60 * 60 * 1000); // Каждый час

function createLogEntry(
  type: SecurityEventType,
  level: SecurityLogEntry['level'],
  message: string,
  details?: any
): SecurityLogEntry {
  return {
    timestamp: new Date().toISOString(),
    type,
    level,
    message,
    details,
  };
}

// Основная функция логирования
export function logSecurityEvent(
  type: SecurityEventType,
  level: SecurityLogEntry['level'],
  message: string,
  details?: {
    ip?: string;
    userAgent?: string;
    userId?: number;
    path?: string;
    method?: string;
    [key: string]: any;
  }
): void {
  const logEntry = createLogEntry(type, level, message, details);

  // В development - выводим в консоль
  if (process.env.NODE_ENV === 'development') {
    const emoji = {
      info: 'ℹ️',
      warning: '⚠️',
      error: '❌',
      critical: '🔴',
    }[level];

    console.log(`[SECURITY ${emoji}]`, {
      type: logEntry.type,
      level: logEntry.level,
      message: logEntry.message,
      ...logEntry.details,
    });
  }

  // Сохраняем в память (в production можно отправлять в внешний сервис)
  securityLogs.push(logEntry);

  // В production можно отправлять критические события в систему мониторинга
  if (level === 'critical' && process.env.NODE_ENV === 'production') {
    // await sendToMonitoringService(logEntry);
  }
}

// Удобные функции для разных типов событий
export function logFailedLogin(email: string, ip?: string, userAgent?: string): void {
  logSecurityEvent('failed_login', 'warning', `Failed login attempt for email: ${email}`, {
    ip,
    userAgent,
    email,
  });
}

export function logSuccessfulLogin(userId: number, email: string, ip?: string, userAgent?: string): void {
  logSecurityEvent('successful_login', 'info', `Successful login for user: ${email}`, {
    ip,
    userAgent,
    userId,
    email,
  });
}

export function logSuspiciousRequest(
  path: string,
  method: string,
  reason: string,
  ip?: string,
  userAgent?: string
): void {
  logSecurityEvent('suspicious_request', 'warning', `Suspicious request: ${reason}`, {
    ip,
    userAgent,
    path,
    method,
    reason,
  });
}

export function logRateLimitExceeded(path: string, ip?: string, userAgent?: string): void {
  logSecurityEvent('rate_limit_exceeded', 'warning', `Rate limit exceeded for path: ${path}`, {
    ip,
    userAgent,
    path,
  });
}

export function logCSRFFailed(path: string, ip?: string, userAgent?: string): void {
  logSecurityEvent('csrf_failed', 'warning', `CSRF token validation failed for path: ${path}`, {
    ip,
    userAgent,
    path,
  });
}

export function logUnauthorizedAccess(path: string, userId?: number, ip?: string, userAgent?: string): void {
  logSecurityEvent('unauthorized_access', 'error', `Unauthorized access attempt to: ${path}`, {
    ip,
    userAgent,
    userId,
    path,
  });
}

export function logDataModification(
  type: string,
  action: string,
  userId: number,
  details?: any,
  ip?: string
): void {
  logSecurityEvent('data_modification', 'info', `${action} ${type}`, {
    ip,
    userId,
    type,
    action,
    ...details,
  });
}

export function logPaymentAttempt(orderId: number, amount: number, method: string, ip?: string): void {
  logSecurityEvent('payment_attempt', 'info', `Payment attempt for order: ${orderId}`, {
    ip,
    orderId,
    amount,
    method,
  });
}

export function logAdminAction(action: string, userId: number, details?: any, ip?: string): void {
  logSecurityEvent('admin_action', 'info', `Admin action: ${action}`, {
    ip,
    userId,
    action,
    ...details,
  });
}

// Получение IP и User-Agent из запроса
export function getRequestInfo(request: Request | { headers: Headers }): {
  ip: string;
  userAgent: string;
} {
  const headers = request.headers;
  const forwarded = headers.get('x-forwarded-for');
  const realIp = headers.get('x-real-ip');
  const ip = forwarded?.split(',')[0] || realIp || 'unknown';
  const userAgent = headers.get('user-agent') || 'unknown';

  return { ip, userAgent };
}

// Получение логов (для админ-панели или мониторинга)
export function getSecurityLogs(limit: number = 100): SecurityLogEntry[] {
  return securityLogs.slice(-limit).reverse();
}

// Очистка логов
export function clearSecurityLogs(): void {
  securityLogs.length = 0;
}

