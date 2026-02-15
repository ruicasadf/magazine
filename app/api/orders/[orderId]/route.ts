import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  const order = await db.prepare('SELECT * FROM orders WHERE id = ?').get(parseInt(params.orderId)) as any
  
  if (!order) {
    return NextResponse.json({ error: 'Заказ не найден' }, { status: 404 })
  }

  const items = await db.prepare(`
    SELECT oi.*, p.name, p.slug, p.images
    FROM order_items oi
    LEFT JOIN products p ON oi.product_id = p.id
    WHERE oi.order_id = ?
  `).all(order.id) as any[]

  return NextResponse.json({
    order: {
      ...order,
      items,
    },
  })
}








