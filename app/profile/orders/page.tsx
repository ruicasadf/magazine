'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import OrderStatusTimeline from '@/components/OrderStatusTimeline'
import { Package } from 'lucide-react'

export default function OrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchOrders()
    // Обновляем заказы каждые 5 секунд, чтобы видеть изменения статусов
    const interval = setInterval(() => {
      fetchOrders()
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/user/orders', { credentials: 'include' })
      if (res.ok) {
        const data = await res.json()
        console.log('Orders received:', data.orders) // Для отладки
        setOrders(data.orders || [])
      } else if (res.status === 401) {
        router.push('/login')
      } else {
        const errorData = await res.json()
        console.error('Error fetching orders:', errorData)
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'processing': return 'bg-blue-100 text-blue-800'
      case 'shipped': return 'bg-purple-100 text-purple-800'
      case 'delivered': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      pending: 'Ожидает обработки',
      processing: 'В обработке',
      shipped: 'Отправлен',
      delivered: 'Доставлен',
      cancelled: 'Отменен',
    }
    return statusMap[status] || status
  }

  if (loading) {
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
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Мои заказы</h1>
          <Link
            href="/profile"
            className="text-blue-600 hover:text-blue-800 font-semibold"
          >
            ← Назад к профилю
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">У вас пока нет заказов</h2>
            <Link
              href="/catalog"
              className="text-blue-600 hover:text-blue-800 font-semibold"
            >
              Перейти в каталог
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map(order => (
              <div key={order.id} className="bg-white rounded-lg shadow-md overflow-hidden">
                {/* Заголовок заказа */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-gray-800">Заказ №{order.id}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {new Date(order.created_at).toLocaleDateString('ru-RU', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">{order.total_amount} ₽</p>
                      <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                        {getStatusText(order.status)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Роадмап статуса доставки */}
                <div className="px-6 py-6 bg-gray-50">
                  <h4 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
                    Статус доставки
                  </h4>
                  <OrderStatusTimeline status={order.status} />
                </div>

                {/* Дополнительная информация */}
                <div className="px-6 py-4 border-t bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 mb-1">Адрес доставки</p>
                      <p className="text-gray-800 font-medium">
                        {order.delivery_city}, {order.delivery_address}
                        {order.delivery_postal_code && `, ${order.delivery_postal_code}`}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-500 mb-1">Способ оплаты</p>
                      <p className="text-gray-800 font-medium">
                        {order.payment_method === 'card' 
                          ? '💳 Банковская карта' 
                          : order.payment_method === 'online'
                          ? '🌐 Онлайн оплата'
                          : order.payment_method === 'yookassa'
                          ? '💳 ЮKassa'
                          : '💵 Наличными при получении'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        Статус оплаты: {
                          order.payment_status === 'paid' 
                            ? '✅ Оплачено' 
                            : order.payment_status === 'failed'
                            ? '❌ Ошибка оплаты'
                            : '⏳ Ожидает оплаты'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

