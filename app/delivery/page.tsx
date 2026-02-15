import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { Truck, Clock, Shield } from 'lucide-react'

export default function DeliveryPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">Доставка</h1>

        <div className="max-w-4xl mx-auto space-y-8">
          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="flex items-center mb-4">
              <Truck className="w-8 h-8 text-blue-600 mr-3" />
              <h2 className="text-2xl font-semibold">Способы доставки</h2>
            </div>
            <div className="space-y-4 text-gray-700">
              <p>
                <strong>Курьерская доставка:</strong> Доставка курьером по указанному адресу. 
                Стоимость доставки рассчитывается при оформлении заказа в зависимости от региона и веса товара.
              </p>
              <p>
                <strong>Доставка СДЭК:</strong> Доставка через отделения СДЭК. 
                Срок доставки: 5-14 рабочих дней в зависимости от региона.
              </p>
              <p>
                <strong>Самовывоз:</strong> Вы можете забрать заказ самостоятельно из нашего пункта выдачи. 
                Адрес и время работы указаны в контактах.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="flex items-center mb-4">
              <Clock className="w-8 h-8 text-blue-600 mr-3" />
              <h2 className="text-2xl font-semibold">Сроки доставки</h2>
            </div>
            <div className="space-y-2 text-gray-700">
              <p>• Уточнить: 1-2 рабочих дня</p>
              <p>• Уточнить: 2-3 рабочих дня</p>
              <p>• Уточнить: 3-5 рабочих дней</p>
              <p>• Уточнить: 5-14 рабочих дней</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <div className="flex items-center mb-4">
              <Shield className="w-8 h-8 text-blue-600 mr-3" />
              <h2 className="text-2xl font-semibold">Условия доставки</h2>
            </div>
            <div className="space-y-2 text-gray-700">
              <p>• Доставка осуществляется только после подтверждения заказа менеджером</p>
              <p>• При получении заказа проверьте целостность упаковки и комплектность товара</p>
              <p>• При отказе от товара стоимость доставки не возвращается</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}














