'use client'

import { useState } from 'react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import toast from 'react-hot-toast'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!email.trim()) {
      toast.error('Введите email')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        toast.error(data.error || 'Не удалось отправить письмо')
        return
      }

      setSent(true)
      toast.success('Если такой email существует, на него отправлено письмо с инструкциями.')
    } catch {
      toast.error('Произошла ошибка при отправке запроса')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-blue-50">
      <Header />
      <main className="flex-grow flex items-center justify-center py-12 px-4">
        <div className="w-full max-w-md bg-white shadow-lg rounded-lg p-8">
          <h1 className="text-3xl font-semibold text-center text-gray-900 mb-2">
            Восстановление пароля
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Укажите email, на который зарегистрирован аккаунт. Если он есть в системе,
            мы отправим ссылку для сброса пароля.
          </p>

          {sent && (
            <div className="mb-6 rounded-md bg-green-50 p-4 text-sm text-green-900">
              Если пользователь с таким email существует, на него отправлено письмо с инструкциями
              по восстановлению пароля.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Введите ваш email"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 py-3 text-white font-semibold transition hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? 'Отправляем...' : 'Отправить ссылку для сброса'}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  )
}


