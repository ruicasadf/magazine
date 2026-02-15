'use client'

import { useParams } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import OrderStatusTimeline from '@/components/OrderStatusTimeline'
import { CheckCircle } from 'lucide-react'

export default function OrderSuccessPage() {
  const params = useParams()
  const orderId = params.orderId as string

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow flex items-center justify-center py-12 px-4">
        <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Заголовок */}
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 p-8 text-center text-white">
            <CheckCircle className="w-20 h-20 mx-auto mb-4 animate-bounce" />
            <h1 className="text-3xl font-bold mb-2">Заказ успешно оформлен!</h1>
            <p className="text-lg opacity-90">
              Заказ №{orderId} принят в обработку
            </p>
          </div>

          {/* Роадмап статуса */}
          <div className="p-8 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-800 mb-6 text-center">
              Отслеживание доставки
            </h2>
            <OrderStatusTimeline status="pending" />
          </div>

          {/* Информация */}
          <div className="p-8 bg-white">
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
              <p className="text-sm text-gray-700">
                <strong>Что дальше?</strong> Мы свяжемся с вами в ближайшее время для подтверждения заказа. 
                Вы можете отслеживать статус доставки в разделе "Мои заказы".
              </p>
            </div>
            
            <div className="space-y-3">
              <Link
                href="/profile/orders"
                className="block w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition text-center"
              >
                Перейти к моим заказам
              </Link>
              <Link
                href="/catalog"
                className="block w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition text-center"
              >
                Продолжить покупки
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}














