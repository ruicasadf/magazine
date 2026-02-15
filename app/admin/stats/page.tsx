'use client'

import { useState, useEffect } from 'react'
import { BarChart3, Package, ShoppingCart, Users, DollarSign, TrendingUp } from 'lucide-react'

export default function AdminStatsPage() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0,
  })
  const [loading, setLoading] = useState(true)
  const [orders, setOrders] = useState<any[]>([])
  const [products, setProducts] = useState<any[]>([])

  useEffect(() => {
    fetchStats()
    fetchRecentOrders()
    fetchTopProducts()
  }, [])

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats')
      if (res.ok) {
        const data = await res.json()
        setStats(data.stats)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecentOrders = async () => {
    try {
      const res = await fetch('/api/admin/orders?limit=5')
      if (res.ok) {
        const data = await res.json()
        setOrders(data.orders.slice(0, 5))
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
    }
  }

  const fetchTopProducts = async () => {
    try {
      const res = await fetch('/api/products?limit=5')
      if (res.ok) {
        const data = await res.json()
        setProducts(data.products.slice(0, 5))
      }
    } catch (error) {
      console.error('Error fetching products:', error)
    }
  }

  if (loading) {
    return <div>Загрузка...</div>
  }

  const statCards = [
    { label: 'Товаров', value: stats.totalProducts, icon: Package, color: 'bg-blue-500' },
    { label: 'Заказов', value: stats.totalOrders, icon: ShoppingCart, color: 'bg-green-500' },
    { label: 'Пользователей', value: stats.totalUsers, icon: Users, color: 'bg-purple-500' },
    { label: 'Выручка', value: `${stats.totalRevenue.toLocaleString('ru-RU')} ₽`, icon: DollarSign, color: 'bg-yellow-500' },
  ]

  return (
    <div>
      <div className="flex items-center space-x-3 mb-8">
        <BarChart3 className="w-8 h-8 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-800">Статистика</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Последние заказы */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Последние заказы</h2>
            <a href="/admin/orders" className="text-blue-600 hover:text-blue-800 text-sm">
              Все заказы →
            </a>
          </div>
          {orders.length === 0 ? (
            <p className="text-gray-500 text-center py-4">Нет заказов</p>
          ) : (
            <div className="space-y-3">
              {orders.map(order => (
                <div key={order.id} className="border-b pb-3 last:border-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">Заказ №{order.id}</p>
                      <p className="text-sm text-gray-600">{order.customer_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-blue-600">{order.total_amount} ₽</p>
                      <p className="text-xs text-gray-500">
                        {new Date(order.created_at).toLocaleDateString('ru-RU')}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Популярные товары */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Популярные товары</h2>
            <a href="/admin/products" className="text-blue-600 hover:text-blue-800 text-sm">
              Все товары →
            </a>
          </div>
          {products.length === 0 ? (
            <p className="text-gray-500 text-center py-4">Нет товаров</p>
          ) : (
            <div className="space-y-3">
              {products.map(product => (
                <div key={product.id} className="border-b pb-3 last:border-0">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-semibold truncate">{product.name}</p>
                      <p className="text-sm text-gray-600">Остаток: {product.stock} шт.</p>
                    </div>
                    <div className="text-right ml-4">
                      <p className="font-semibold text-blue-600">{product.price} ₽</p>
                      {product.is_sale && (
                        <p className="text-xs text-red-600">Скидка</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Дополнительная статистика */}
      <div className="mt-6 bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Аналитика</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <TrendingUp className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Средний чек</p>
            <p className="text-xl font-bold text-gray-800">
              {stats.totalOrders > 0 
                ? `${Math.round(stats.totalRevenue / stats.totalOrders).toLocaleString('ru-RU')} ₽`
                : '0 ₽'}
            </p>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <ShoppingCart className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Товаров на складе</p>
            <p className="text-xl font-bold text-gray-800">
              {products.reduce((sum, p) => sum + (p.stock || 0), 0)}
            </p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Активных пользователей</p>
            <p className="text-xl font-bold text-gray-800">{stats.totalUsers}</p>
          </div>
        </div>
      </div>
    </div>
  )
}


















