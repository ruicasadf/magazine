import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { Mail, Phone, MapPin, Clock } from 'lucide-react'

export default function ContactsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">Контакты</h1>

        <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="flex items-center mb-4">
              <Phone className="w-6 h-6 text-blue-600 mr-3" />
              <h2 className="text-xl font-semibold">Телефон</h2>
            </div>
            <p className="text-gray-700">+7 (914) 674-30-01</p>
            <p className="text-sm text-gray-500 mt-2">Пн-Вс: 9:00 - 21:00</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="flex items-center mb-4">
              <Mail className="w-6 h-6 text-blue-600 mr-3" />
              <h2 className="text-xl font-semibold">Email</h2>
            </div>
            <p className="text-gray-700">de_caspri@gmail.com</p>
            <p className="text-sm text-gray-500 mt-2">Ответим в течение 24 часов</p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="flex items-center mb-4">
              <MapPin className="w-6 h-6 text-blue-600 mr-3" />
              <h2 className="text-xl font-semibold">Адрес</h2>
            </div>
            <p className="text-gray-700">
              г. если надо<br />
              Офис 101
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="flex items-center mb-4">
              <Clock className="w-6 h-6 text-blue-600 mr-3" />
              <h2 className="text-xl font-semibold">Режим работы</h2>
            </div>
            <div className="text-gray-700 space-y-1">
              <p>Понедельник - Пятница: 9:00 - 21:00</p>
              <p>Суббота - Воскресенье: 10:00 - 20:00</p>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto mt-8 bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-semibold mb-4">Напишите нам</h2>
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Ваше имя</label>
              <input
                type="text"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Сообщение</label>
              <textarea
                rows={5}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Отправить
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  )
}














