'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { CreditCard, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

export default function PaymentPage() {
  const params = useParams()
  const router = useRouter()
  const orderId = params.orderId as string
  const [loading, setLoading] = useState(false)
  const [order, setOrder] = useState<any>(null)

  useEffect(() => {
    fetchOrder()
  }, [orderId])

  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/orders/${orderId}`)
      if (res.ok) {
        const data = await res.json()
        setOrder(data.order)
      }
    } catch (error) {
      console.error('Error fetching order:', error)
    }
  }

  const handlePayment = async () => {
    setLoading(true)
    try {
      // Здесь должна быть реальная интеграция с платежной системой
      // Для демонстрации просто обновляем статус заказа
      const res = await fetch(`/api/orders/${orderId}/pay`, {
        method: 'POST',
      })

      if (res.ok) {
        toast.success('Оплата успешно выполнена!')
        router.push(`/order-success/${orderId}`)
      } else {
        toast.error('Ошибка при обработке платежа')
      }
    } catch (error) {
      toast.error('Произошла ошибка')
    } finally {
      setLoading(false)
    }
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div>Загрузка...</div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-8">
              <CreditCard className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h1 className="text-3xl font-bold mb-2">Оплата заказа</h1>
              <p className="text-gray-600">Заказ №{order.id}</p>
            </div>

            <div className="bg-blue-50 rounded-lg p-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-700">Сумма к оплате:</span>
                <span className="text-2xl font-bold text-blue-600">{order.total_amount} ₽</span>
              </div>
            </div>

            <div className="mb-6">
              <h2 className="text-lg font-semibold mb-4">Данные для оплаты</h2>
              <div className="space-y-2 text-gray-700">
                <p><strong>Способ оплаты:</strong> {order.payment_method === 'card' ? 'Банковская карта' : 'ЮKassa'}</p>
                <p><strong>Получатель:</strong> {order.customer_name}</p>
                <p><strong>Email:</strong> {order.customer_email}</p>
              </div>
            </div>

            {/* Здесь должен быть реальный виджет оплаты от платежной системы */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 mb-6 text-center">
              <p className="text-gray-600 mb-4">
                {order.payment_method === 'card' 
                  ? 'Вставьте виджет оплаты банковской картой (Stripe, ЮKassa и т.д.)'
                  : 'Вставьте виджет оплаты через ЮKassa'}
              </p>
              <p className="text-sm text-gray-500">
                В реальном проекте здесь будет интегрирован виджет от выбранной платежной системы
              </p>
            </div>

            {/* Демо-кнопка для тестирования */}
            <div className="space-y-4">
              <button
                onClick={handlePayment}
                disabled={loading}
                className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <>Обработка...</>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    <span>Подтвердить оплату (демо)</span>
                  </>
                )}
              </button>
              <button
                onClick={() => router.push('/')}
                className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
              >
                Отменить
              </button>
            </div>

            <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-800">
                <strong>Примечание:</strong> Это демо-версия. В реальном проекте здесь будет интегрирован 
                реальный виджет оплаты от Stripe, ЮKassa или другой платежной системы.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}


















