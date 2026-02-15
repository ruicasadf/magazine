import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || JWT_SECRET + '-refresh';

export interface TokenPayload {
  userId: number;
  email: string;
  role: string;
}

// Access token - короткоживущий (15 минут)
export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '15m' });
}

// Refresh token - долгоживущий (30 дней)
export function generateRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: '30d' });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export function verifyRefreshToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_REFRESH_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export function hashPassword(password: string): string {
  return bcrypt.hashSync(password, 10);
}

export function comparePassword(password: string, hash: string): boolean {
  return bcrypt.compareSync(password, hash);
}

export function getAuthToken(request: NextRequest): string | null {
  const token = request.cookies.get('token')?.value;
  return token || null;
}

export function getRefreshToken(request: NextRequest): string | null {
  const token = request.cookies.get('refreshToken')?.value;
  return token || null;
}

export function getAuthUser(request: NextRequest): TokenPayload | null {
  const token = getAuthToken(request);
  if (!token) {
    // Пытаемся обновить токен через refresh token
    const refreshToken = getRefreshToken(request);
    if (refreshToken) {
      const payload = verifyRefreshToken(refreshToken);
      if (payload) {
        // Возвращаем payload, но не обновляем токены здесь
        // Это должно делаться в отдельном endpoint
        return payload;
      }
    }
    return null;
  }
  return verifyToken(token);
}


