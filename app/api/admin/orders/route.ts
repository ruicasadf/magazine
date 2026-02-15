import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getAuthUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const user = getAuthUser(request)
  
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Доступ запрещен' }, { status: 403 })
  }

  const searchParams = request.nextUrl.searchParams
  const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined

  let orders = await db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as any[]
  
  if (limit) {
    orders = orders.slice(0, limit)
  }
  
  return NextResponse.json({ orders })
}

