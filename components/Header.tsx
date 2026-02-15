'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { ShoppingCart, User, Search, Menu, X } from 'lucide-react'
import { getCartItemCount } from '@/lib/cart'

export default function Header() {
  const router = useRouter()
  const [cartCount, setCartCount] = useState(0)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  const checkAuth = async () => {
    // Проверяем через API, так как cookie может быть httpOnly
    try {
      const res = await fetch('/api/user', { credentials: 'include' })
      setIsLoggedIn(res.ok)
    } catch {
      // Если API недоступен, проверяем cookie напрямую
      const token = document.cookie.split('; ').find(row => row.startsWith('token='))
      setIsLoggedIn(!!token)
    }
  }

  useEffect(() => {
    checkAuth()
    setCartCount(getCartItemCount())
    
    const cartInterval = setInterval(() => {
      setCartCount(getCartItemCount())
    }, 1000)

    // Проверяем авторизацию реже, но сразу после монтирования и при фокусе
    const authInterval = setInterval(() => {
      checkAuth()
    }, 2000)

    const handleFocus = () => {
      checkAuth()
    }
    
    window.addEventListener('focus', handleFocus)

    return () => {
      clearInterval(cartInterval)
      clearInterval(authInterval)
      window.removeEventListener('focus', handleFocus)
    }
  }, [])

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch (error) {
      console.error('Logout error:', error)
    }
    document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT'
    setIsLoggedIn(false)
    router.push('/')
    router.refresh()
  }

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="text-2xl font-bold text-blue-600">
            Де-каспри
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/catalog" className="text-gray-700 hover:text-blue-600 transition">
              Каталог
            </Link>
            <Link href="/about" className="text-gray-700 hover:text-blue-600 transition">
              О нас
            </Link>
            <Link href="/delivery" className="text-gray-700 hover:text-blue-600 transition">
              Доставка
            </Link>
            <Link href="/faq" className="text-gray-700 hover:text-blue-600 transition">
              FAQ
            </Link>
            <Link href="/contacts" className="text-gray-700 hover:text-blue-600 transition">
              Контакты
            </Link>
          </nav>

          <div className="flex items-center space-x-4">
            <Link href="/catalog?search=" className="text-gray-700 hover:text-blue-600">
              <Search className="w-5 h-5" />
            </Link>
            <Link href="/cart" className="relative text-gray-700 hover:text-blue-600">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
            {isLoggedIn ? (
              <>
                <Link href="/profile" className="text-gray-700 hover:text-blue-600">
                  <User className="w-5 h-5" />
                </Link>
                <button onClick={handleLogout} className="text-gray-700 hover:text-blue-600">
                  Выход
                </button>
              </>
            ) : (
              <Link href="/login" className="text-gray-700 hover:text-blue-600">
                Вход
              </Link>
            )}
            <button
              className="md:hidden text-gray-700"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <nav className="md:hidden py-4 border-t">
            <Link href="/catalog" className="block py-2 text-gray-700 hover:text-blue-600">
              Каталог
            </Link>
            <Link href="/about" className="block py-2 text-gray-700 hover:text-blue-600">
              О нас
            </Link>
            <Link href="/delivery" className="block py-2 text-gray-700 hover:text-blue-600">
              Доставка
            </Link>
            <Link href="/faq" className="block py-2 text-gray-700 hover:text-blue-600">
              FAQ
            </Link>
            <Link href="/contacts" className="block py-2 text-gray-700 hover:text-blue-600">
              Контакты
            </Link>
          </nav>
        )}
      </div>
    </header>
  )
}

