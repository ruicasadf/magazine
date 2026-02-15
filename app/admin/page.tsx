'use client'

import { useState, useEffect } from 'react'
import { Package, ShoppingCart, Users, DollarSign } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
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

  if (loading) {
    return <div>Загрузка...</div>
  }

  const statCards = [
    { label: 'Товаров', value: stats.totalProducts, icon: Package, color: 'bg-blue-500' },
    { label: 'Заказов', value: stats.totalOrders, icon: ShoppingCart, color: 'bg-green-500' },
    { label: 'Пользователей', value: stats.totalUsers, icon: Users, color: 'bg-purple-500' },
    { label: 'Выручка', value: `${stats.totalRevenue} ₽`, icon: DollarSign, color: 'bg-yellow-500' },
  ]

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Панель управления</h1>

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

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Быстрые действия</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/admin/products/new"
            className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-blue-500 hover:bg-blue-50 transition"
          >
            <Package className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <span className="text-gray-700 font-semibold">Добавить товар</span>
          </a>
          <a
            href="/admin/categories/new"
            className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-blue-500 hover:bg-blue-50 transition"
          >
            <span className="text-2xl mb-2 block">🏷️</span>
            <span className="text-gray-700 font-semibold">Добавить категорию</span>
          </a>
          <a
            href="/admin/orders"
            className="p-4 border-2 border-dashed border-gray-300 rounded-lg text-center hover:border-blue-500 hover:bg-blue-50 transition"
          >
            <ShoppingCart className="w-8 h-8 mx-auto mb-2 text-gray-400" />
            <span className="text-gray-700 font-semibold">Просмотреть заказы</span>
          </a>
        </div>
      </div>
    </div>
  )
}


















