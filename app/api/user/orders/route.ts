import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'
import { getAuthUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const user = getAuthUser(request)
  if (!user) {
    return NextResponse.json({ error: 'Не авторизован' }, { status: 401 })
  }

  // Получаем email пользователя
  const userData = await db.prepare('SELECT email FROM users WHERE id = ?').get(user.userId) as any
  
  if (!userData?.email) {
    return NextResponse.json({ orders: [] })
  }

  // Получаем ВСЕ заказы и фильтруем их
  const allOrders = await db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all() as any[]
  
  // Фильтруем заказы:
  // 1. Заказы, где user_id совпадает с текущим пользователем
  // 2. Заказы, где user_id null или undefined, но customer_email совпадает с email пользователя
  const userOrders = allOrders.filter(order => {
    // Заказ принадлежит пользователю по user_id
    if (order.user_id === user.userId) {
      return true
    }
    // Заказ создан без авторизации, но email совпадает
    if ((!order.user_id || order.user_id === null) && order.customer_email === userData.email) {
      return true
    }
    return false
  })
  
  // Сортируем по дате создания (новые сначала)
  const sortedOrders = userOrders.sort((a, b) => {
    const dateA = new Date(a.created_at).getTime()
    const dateB = new Date(b.created_at).getTime()
    return dateB - dateA
  })

  return NextResponse.json({ orders: sortedOrders })
}

