'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Tag, 
  BarChart3,
  Shield,
  LogOut
} from 'lucide-react'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAdmin()
  }, [])

  const checkAdmin = async () => {
    try {
      const res = await fetch('/api/admin/check')
      if (res.ok) {
        setIsAdmin(true)
      } else {
        router.push('/login')
      }
    } catch (error) {
      router.push('/login')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Загрузка...</div>
      </div>
    )
  }

  if (!isAdmin) {
    return null
  }

  const menuItems = [
    { href: '/admin', label: 'Панель управления', icon: LayoutDashboard },
    { href: '/admin/products', label: 'Товары', icon: Package },
    { href: '/admin/categories', label: 'Категории', icon: Tag },
    { href: '/admin/orders', label: 'Заказы', icon: ShoppingCart },
    { href: '/admin/stats', label: 'Статистика', icon: BarChart3 },
    { href: '/admin/security', label: 'Безопасность', icon: Shield },
  ]

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="flex">
        <aside className="w-64 bg-blue-900 text-white min-h-screen">
          <div className="p-6">
            <h1 className="text-2xl font-bold mb-8">Де-каспри</h1>
            <nav className="space-y-2">
              {menuItems.map(item => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center space-x-3 p-3 rounded-lg transition ${
                      isActive ? 'bg-blue-800' : 'hover:bg-blue-800'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </nav>
            <div className="mt-8 pt-8 border-t border-blue-800">
              <Link
                href="/"
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-blue-800 transition mb-2"
              >
                <span>← На сайт</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-blue-800 transition w-full text-left"
              >
                <LogOut className="w-5 h-5" />
                <span>Выход</span>
              </button>
            </div>
          </div>
        </aside>

        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

