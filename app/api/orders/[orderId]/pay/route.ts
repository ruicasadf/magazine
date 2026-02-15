import { NextRequest, NextResponse } from 'next/server'
import db from '@/lib/db'

export async function POST(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const orderId = parseInt(params.orderId)
    
    // Обновляем статус оплаты заказа
    await db.prepare('UPDATE orders SET payment_status = ?, status = ? WHERE id = ?').run(
      'paid',
      'processing',
      orderId
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Payment processing error:', error)
    return NextResponse.json(
      { error: 'Ошибка при обработке платежа' },
      { status: 500 }
    )
  }
}








