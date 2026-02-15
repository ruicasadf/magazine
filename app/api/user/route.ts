import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getAuthUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const user = getAuthUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  }

  const userData = await db.prepare('SELECT id, email, name, phone, role, created_at FROM users WHERE id = ?').get(user.userId) as any
  return NextResponse.json({ user: userData })
}

export async function PUT(request: NextRequest) {
  const user = getAuthUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  }

  const { name, phone } = await request.json()
  
  await db.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?').run(name, phone || null, user.userId)
  
  const userData = await db.prepare('SELECT id, email, name, phone, role, created_at FROM users WHERE id = ?').get(user.userId) as any
  return NextResponse.json({ user: userData })
}








