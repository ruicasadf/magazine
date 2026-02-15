import Header from '@/components/Header'
import Footer from '@/components/Footer'

export default function ReturnPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">Возврат товара</h1>

        <div className="max-w-4xl mx-auto space-y-8">
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold mb-4">Условия возврата</h2>
            <div className="space-y-4 text-gray-700">
              <p>
                Вы можете вернуть товар в течение 14 дней с момента покупки при соблюдении следующих условий:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Товар не был в употреблении</li>
                <li>Сохранены товарный вид и потребительские свойства</li>
                <li>Сохранена оригинальная упаковка</li>
                <li>Присутствуют все комплектующие и документы</li>
                <li>Товар не входит в перечень товаров, не подлежащих возврату</li>
              </ul>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold mb-4">Как вернуть товар</h2>
            <div className="space-y-4 text-gray-700">
              <div>
                <h3 className="font-semibold mb-2">1. Свяжитесь с нами</h3>
                <p>Напишите на email info@dekaspri.ru или позвоните по телефону +7 (999) 123-45-67</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">2. Подготовьте товар</h3>
                <p>Упакуйте товар в оригинальную упаковку со всеми комплектующими</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">3. Отправьте товар</h3>
                <p>Отправьте товар по адресу, который мы вам предоставим, или верните курьеру</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">4. Получите возврат</h3>
                <p>После проверки товара мы вернем вам деньги тем же способом, которым была произведена оплата</p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-6">
            <p className="text-gray-700">
              <strong>Важно:</strong> Срок возврата денежных средств составляет 10 рабочих дней с момента получения 
              товара нашим складом и подтверждения соответствия условиям возврата.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}


















