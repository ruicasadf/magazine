'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Image from 'next/image'
import { getCart, removeFromCart, updateCartItemQuantity, getCartTotal, clearCart } from '@/lib/cart'
import { CartItem } from '@/types'
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react'
import toast from 'react-hot-toast'
import { parseProductMedia, isVideoSource } from '@/lib/media'

export default function CartPage() {
  const router = useRouter()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [total, setTotal] = useState(0)

  useEffect(() => {
    updateCart()
  }, [])

  const updateCart = () => {
    const items = getCart()
    setCartItems(items)
    setTotal(getCartTotal())
  }

  const handleRemove = (productId: number) => {
    removeFromCart(productId)
    updateCart()
    toast.success('Товар удален из корзины')
  }

  const handleQuantityChange = (productId: number, newQuantity: number) => {
    if (newQuantity < 1) {
      handleRemove(productId)
      return
    }
    if (newQuantity > cartItems.find(item => item.product.id === productId)?.product.stock || 0) {
      toast.error('Недостаточно товара на складе')
      return
    }
    updateCartItemQuantity(productId, newQuantity)
    updateCart()
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center py-12">
          <div className="text-center">
            <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Корзина пуста</h2>
            <Link
              href="/catalog"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition inline-block"
            >
              Перейти в каталог
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Корзина</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map(item => (
              <div key={item.product.id} className="bg-white rounded-lg shadow-md p-6 flex flex-col sm:flex-row gap-4">
                <div className="relative w-full sm:w-32 h-32 bg-gray-100 rounded-lg flex-shrink-0 overflow-hidden">
                  {(() => {
                    const media = parseProductMedia(item.product.images)
                    const first = media[0]
                    if (!first) {
                      return (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          Нет изображения
                        </div>
                      )
                    }
                    if (isVideoSource(first)) {
                      return (
                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-700 px-2 text-center">
                          Видео товара
                        </div>
                      )
                    }
                    return (
                      <Image
                        src={first}
                        alt={item.product.name}
                        fill
                        className="object-cover rounded-lg"
                      />
                    )
                  })()}
                </div>

                <div className="flex-grow">
                  <h3 className="text-xl font-semibold mb-2">{item.product.name}</h3>
                  <p className="text-blue-600 font-bold text-lg mb-4">
                    {item.product.price} ₽
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleQuantityChange(item.product.id, item.quantity - 1)}
                        className="bg-gray-200 p-2 rounded hover:bg-gray-300"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-12 text-center font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(item.product.id, item.quantity + 1)}
                        disabled={item.quantity >= item.product.stock}
                        className="bg-gray-200 p-2 rounded hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center space-x-4">
                      <span className="text-lg font-semibold">
                        {item.product.price * item.quantity} ₽
                      </span>
                      <button
                        onClick={() => handleRemove(item.product.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-20">
              <h2 className="text-xl font-bold mb-4">Итого</h2>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span>Товаров:</span>
                  <span>{cartItems.reduce((sum, item) => sum + item.quantity, 0)} шт.</span>
                </div>
                <div className="flex justify-between text-xl font-bold pt-4 border-t">
                  <span>Сумма:</span>
                  <span className="text-blue-600">{total} ₽</span>
                </div>
              </div>
              <Link
                href="/checkout"
                className="block w-full bg-blue-600 text-white text-center py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Оформить заказ
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}













