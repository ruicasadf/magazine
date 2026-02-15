'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { getCart, clearCart, getCartTotal } from '@/lib/cart'
import { CartItem } from '@/types'
import toast from 'react-hot-toast'

export default function CheckoutPage() {
  const router = useRouter()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    city: '',
    postal_code: '',
    address: '',
    payment_method: 'card',
    notes: '',
  })

  useEffect(() => {
    const items = getCart()
    if (items.length === 0) {
      router.push('/cart')
      return
    }
    setCartItems(items)
    setTotal(getCartTotal())
    
    // Заполняем форму данными пользователя, если он авторизован
    fetch('/api/user')
      .then(res => res.json())
      .then(data => {
        if (data.user) {
          setFormData(prev => ({
            ...prev,
            name: data.user.name || prev.name,
            email: data.user.email || prev.email,
            phone: data.user.phone || prev.phone,
          }))
        }
      })
      .catch(() => {
        // Пользователь не авторизован, оставляем форму пустой
      })
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems,
          delivery: {
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            city: formData.city,
            postal_code: formData.postal_code,
            address: formData.address,
            notes: formData.notes,
          },
          payment_method: formData.payment_method,
        }),
      })

      const data = await res.json()

      if (res.ok) {
        clearCart()
        toast.success('Заказ успешно оформлен!')
        
        // Если выбран реальный способ оплаты, перенаправляем на страницу оплаты
        if (formData.payment_method === 'card' || formData.payment_method === 'yookassa') {
          router.push(`/payment/${data.order.id}`)
        } else {
          router.push(`/order-success/${data.order.id}`)
        }
      } else {
        toast.error(data.error || 'Ошибка при оформлении заказа')
      }
    } catch (error) {
      toast.error('Произошла ошибка при отправке заказа')
    } finally {
      setLoading(false)
    }
  }

  if (cartItems.length === 0) {
    return null
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Оформление заказа</h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Данные покупателя */}
            <section className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Данные покупателя</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Имя *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Телефон *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </section>

            {/* Адрес доставки */}
            <section className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Адрес доставки</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Город *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Почтовый индекс *</label>
                  <input
                    type="text"
                    required
                    value={formData.postal_code}
                    onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Адрес *</label>
                  <textarea
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </section>

            {/* Способ оплаты */}
            <section className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Способ оплаты</h2>
              <div className="space-y-3">
                <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-blue-50">
                  <input
                    type="radio"
                    name="payment_method"
                    value="card"
                    checked={formData.payment_method === 'card'}
                    onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                    className="w-4 h-4"
                  />
                  <div>
                    <div className="font-semibold">Банковская карта</div>
                    <div className="text-sm text-gray-600">Visa, MasterCard, МИР</div>
                  </div>
                </label>
                <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-blue-50">
                  <input
                    type="radio"
                    name="payment_method"
                    value="yookassa"
                    checked={formData.payment_method === 'yookassa'}
                    onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                    className="w-4 h-4"
                  />
                  <div>
                    <div className="font-semibold">ЮKassa</div>
                    <div className="text-sm text-gray-600">Электронные кошельки, интернет-банк</div>
                  </div>
                </label>
                <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-blue-50">
                  <input
                    type="radio"
                    name="payment_method"
                    value="cash"
                    checked={formData.payment_method === 'cash'}
                    onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                    className="w-4 h-4"
                  />
                  <div>
                    <div className="font-semibold">Наличными при получении</div>
                    <div className="text-sm text-gray-600">Оплата курьеру</div>
                  </div>
                </label>
              </div>
            </section>

            {/* Примечания */}
            <section className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Примечания к заказу</h2>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                rows={3}
                placeholder="Дополнительная информация..."
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </section>
          </div>

          {/* Итого */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-20">
              <h2 className="text-xl font-bold mb-4">Ваш заказ</h2>
              <div className="space-y-2 mb-4">
                {cartItems.map(item => (
                  <div key={item.product.id} className="flex justify-between text-sm">
                    <span>{item.product.name} x{item.quantity}</span>
                    <span>{item.product.price * item.quantity} ₽</span>
                  </div>
                ))}
                <div className="flex justify-between text-xl font-bold pt-4 border-t">
                  <span>Итого:</span>
                  <span className="text-blue-600">{total} ₽</span>
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition"
              >
                {loading ? 'Оформление...' : 'Оформить заказ'}
              </button>
            </div>
          </div>
        </form>
      </main>
      <Footer />
    </div>
  )
}

