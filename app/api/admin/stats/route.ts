import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getAuthUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const user = getAuthUser(request)
  
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Доступ запрещен' }, { status: 403 })
  }

  const totalProducts = await db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number } | null
  const totalOrders = await db.prepare('SELECT COUNT(*) as count FROM orders').get() as { count: number } | null
  const totalUsers = await db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number } | null
  
  // Для SUM нужно обработать вручную, так как наша БД не поддерживает агрегатные функции
  const orders = await db.prepare('SELECT * FROM orders WHERE payment_status = ?').all('paid') as any[]
  const totalRevenue = orders.reduce((sum, order) => sum + (order.total_amount || 0), 0)

  return NextResponse.json({
    stats: {
      totalProducts: totalProducts?.count || 0,
      totalOrders: totalOrders?.count || 0,
      totalUsers: totalUsers?.count || 0,
      totalRevenue: totalRevenue || 0,
    },
  })
}

