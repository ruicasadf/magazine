import Header from '@/components/Header'
import Footer from '@/components/Footer'

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">О нас</h1>

        <div className="max-w-4xl mx-auto space-y-8">
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold mb-4">Добро пожаловать в Де-каспри</h2>
            <p className="text-gray-700 leading-relaxed">
              Де-каспри — это современный интернет-магазин, специализирующийся на продаже товаров 
              для зимней рыбалки. Мы предлагаем широкий ассортимент качественных товаров от проверенных 
              производителей по доступным ценам с быстрой доставкой по всей стране.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold mb-4">Наша миссия</h2>
            <p className="text-gray-700 leading-relaxed">
              Мы стремимся сделать зимнюю рыбалку доступной и комфортной для каждого. Наша цель — 
              предоставить покупателям качественные товары, отличный сервис и удобные условия покупки.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold mb-4">Почему выбирают нас</h2>
            <ul className="space-y-3 text-gray-700">
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">✓</span>
                <span>Широкий ассортимент товаров для зимней рыбалки</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">✓</span>
                <span>Только качественные товары от проверенных производителей</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">✓</span>
                <span>Доступные цены и регулярные акции</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">✓</span>
                <span>Быстрая доставка по всей России</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">✓</span>
                <span>Профессиональная консультация и поддержка</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-2">✓</span>
                <span>Гарантия на все товары</span>
              </li>
            </ul>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}














