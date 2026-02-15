import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { getAuthUser } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = getAuthUser(request);
    
    if (!user || user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Доступ запрещен' },
        { status: 403 }
      );
    }

    const userData = await db.prepare('SELECT two_factor_enabled, two_factor_backup_codes FROM users WHERE id = ?').get(user.userId) as any;

    if (!userData) {
      return NextResponse.json(
        { error: 'Пользователь не найден' },
        { status: 404 }
      );
    }

    const backupCodes = userData.two_factor_backup_codes 
      ? JSON.parse(userData.two_factor_backup_codes) 
      : [];

    return NextResponse.json({
      enabled: Boolean(userData.two_factor_enabled),
      backupCodesCount: backupCodes.length,
    });
  } catch (error) {
    console.error('2FA status error:', error);
    return NextResponse.json(
      { error: 'Ошибка при получении статуса 2FA' },
      { status: 500 }
    );
  }
}

