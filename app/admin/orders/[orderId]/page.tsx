'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Package, MapPin, User, Mail, Phone, CreditCard } from 'lucide-react'
import { Order, OrderItem } from '@/types'

interface OrderWithItems extends Order {
  items: (OrderItem & {
    name?: string
    slug?: string
    images?: string
  })[]
}

export default function AdminOrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const orderId = params.orderId as string
  const [order, setOrder] = useState<OrderWithItems | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    fetchOrder()
  }, [orderId])

  const fetchOrder = async () => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`)
      if (res.ok) {
        const data = await res.json()
        setOrder(data.order)
      } else if (res.status === 404) {
        router.push('/admin/orders')
      }
    } catch (error) {
      console.error('Error fetching order:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (status: string) => {
    setUpdating(true)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (res.ok) {
        fetchOrder()
      }
    } catch (error) {
      console.error('Error updating order:', error)
    } finally {
      setUpdating(false)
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
      pending: 'Ожидает',
      processing: 'В обработке',
      shipped: 'Отправлен',
      delivered: 'Доставлен',
      cancelled: 'Отменен',
    }
    return statusMap[status] || status
  }

  const getPaymentStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      pending: 'Ожидает оплаты',
      paid: 'Оплачено',
      failed: 'Ошибка оплаты',
    }
    return statusMap[status] || status
  }

  const getPaymentMethodText = (method: string) => {
    const methodMap: Record<string, string> = {
      card: 'Банковская карта',
      online: 'Онлайн оплата',
      yookassa: 'ЮKassa',
      cash: 'Наличными при получении',
    }
    return methodMap[method] || method
  }

  if (loading) {
    return <div>Загрузка...</div>
  }

  if (!order) {
    return (
      <div>
        <p>Заказ не найден</p>
        <Link href="/admin/orders" className="text-blue-600 hover:text-blue-800">
          ← Назад к заказам
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <Link
            href="/admin/orders"
            className="text-gray-600 hover:text-gray-800 transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-3xl font-bold text-gray-800">
            Заказ №{order.id}
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
            {getStatusText(order.status)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Основная информация */}
        <div className="lg:col-span-2 space-y-6">
          {/* Товары заказа */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <Package className="w-5 h-5 mr-2" />
              Товары в заказе
            </h2>
            {order.items && order.items.length > 0 ? (
              <div className="space-y-4">
                {order.items.map((item) => {
                  let images: string[] = []
                  if (item.images) {
                    try {
                      images = typeof item.images === 'string' ? JSON.parse(item.images) : item.images
                    } catch {
                      images = Array.isArray(item.images) ? item.images : [item.images]
                    }
                  }
                  const firstImage = images && images.length > 0 ? images[0] : null
                  
                  return (
                    <div key={item.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                      {firstImage && (
                        <img
                          src={firstImage}
                          alt={item.name || 'Товар'}
                          className="w-20 h-20 object-cover rounded"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">
                          {item.name || `Товар #${item.product_id}`}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Количество: {item.quantity} шт.
                        </p>
                        <p className="text-sm text-gray-600">
                          Цена за единицу: {item.price} ₽
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-800">
                          {(item.price * item.quantity).toFixed(2)} ₽
                        </p>
                      </div>
                    </div>
                  )
                })}
                <div className="border-t pt-4 mt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-gray-800">Итого:</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {order.total_amount} ₽
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">Товары не найдены</p>
            )}
          </div>

          {/* Адрес доставки */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <MapPin className="w-5 h-5 mr-2" />
              Адрес доставки
            </h2>
            <div className="space-y-2 text-gray-700">
              <p className="font-medium">
                {order.delivery_city}, {order.delivery_address}
              </p>
              {order.delivery_postal_code && (
                <p className="text-sm text-gray-600">
                  Индекс: {order.delivery_postal_code}
                </p>
              )}
            </div>
          </div>

          {/* Примечания */}
          {order.notes && (
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Примечания к заказу</h2>
              <p className="text-gray-700">{order.notes}</p>
            </div>
          )}
        </div>

        {/* Боковая панель */}
        <div className="space-y-6">
          {/* Информация о клиенте */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Информация о клиенте
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500 mb-1">Имя</p>
                <p className="font-medium text-gray-800">{order.customer_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1 flex items-center">
                  <Mail className="w-4 h-4 mr-1" />
                  Email
                </p>
                <p className="font-medium text-gray-800">{order.customer_email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1 flex items-center">
                  <Phone className="w-4 h-4 mr-1" />
                  Телефон
                </p>
                <p className="font-medium text-gray-800">{order.customer_phone}</p>
              </div>
            </div>
          </div>

          {/* Информация об оплате */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              <CreditCard className="w-5 h-5 mr-2" />
              Оплата
            </h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500 mb-1">Способ оплаты</p>
                <p className="font-medium text-gray-800">
                  {getPaymentMethodText(order.payment_method)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Статус оплаты</p>
                <p className={`font-medium ${
                  order.payment_status === 'paid' 
                    ? 'text-green-600' 
                    : order.payment_status === 'failed'
                    ? 'text-red-600'
                    : 'text-yellow-600'
                }`}>
                  {getPaymentStatusText(order.payment_status)}
                </p>
              </div>
            </div>
          </div>

          {/* Управление статусом */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Управление статусом</h2>
            <select
              value={order.status}
              onChange={(e) => updateOrderStatus(e.target.value)}
              disabled={updating}
              className="w-full text-sm border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="pending">Ожидает</option>
              <option value="processing">В обработке</option>
              <option value="shipped">Отправлен</option>
              <option value="delivered">Доставлен</option>
              <option value="cancelled">Отменен</option>
            </select>
            {updating && (
              <p className="text-sm text-gray-500 mt-2">Обновление...</p>
            )}
          </div>

          {/* Дополнительная информация */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Дополнительно</h2>
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-gray-500">Дата создания</p>
                <p className="text-gray-800 font-medium">
                  {new Date(order.created_at).toLocaleDateString('ru-RU', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              {order.user_id && (
                <div>
                  <p className="text-gray-500">ID пользователя</p>
                  <p className="text-gray-800 font-medium">#{order.user_id}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

