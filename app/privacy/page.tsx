import Header from '@/components/Header'
import Footer from '@/components/Footer'

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">Политика конфиденциальности</h1>

        <div className="max-w-4xl mx-auto space-y-8">
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold mb-4">1. Общие положения</h2>
            <p className="text-gray-700 leading-relaxed">
              Настоящая Политика конфиденциальности определяет порядок обработки и защиты персональных данных 
              пользователей интернет-магазина "Де-каспри". Мы обязуемся защищать вашу конфиденциальность и 
              обеспечивать безопасность ваших персональных данных.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold mb-4">2. Собираемые данные</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              Мы собираем следующие персональные данные:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4">
              <li>Имя и контактная информация (email, телефон)</li>
              <li>Адрес доставки</li>
              <li>Информация о заказах</li>
              <li>Данные для оплаты (обрабатываются платежными системами)</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold mb-4">3. Использование данных</h2>
            <p className="text-gray-700 leading-relaxed">
              Мы используем ваши персональные данные для:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4 mt-4">
              <li>Обработки и выполнения ваших заказов</li>
              <li>Связи с вами по вопросам заказов</li>
              <li>Улучшения качества обслуживания</li>
              <li>Отправки информации о новых товарах и акциях (только с вашего согласия)</li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold mb-4">4. Защита данных</h2>
            <p className="text-gray-700 leading-relaxed">
              Мы применяем современные технологии и методы защиты для обеспечения безопасности ваших 
              персональных данных. Все данные передаются по защищенному соединению (HTTPS), а платежная 
              информация обрабатывается через надежные платежные системы.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-semibold mb-4">5. Права пользователей</h2>
            <p className="text-gray-700 leading-relaxed">
              Вы имеете право:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700 ml-4 mt-4">
              <li>Получать информацию о ваших персональных данных</li>
              <li>Требовать исправления неточных данных</li>
              <li>Требовать удаления ваших данных</li>
              <li>Отозвать согласие на обработку данных</li>
            </ul>
          </div>

          <div className="bg-blue-50 rounded-lg p-6">
            <p className="text-gray-700">
              Если у вас есть вопросы по поводу обработки ваших персональных данных, 
              свяжитесь с нами по email: info@dekaspri.ru
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}


















