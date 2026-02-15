import Header from '@/components/Header'
import Footer from '@/components/Footer'

export default function FAQPage() {
  const faqs = [
    {
      question: 'Как оформить заказ?',
      answer: 'Выберите товары в каталоге, добавьте их в корзину, перейдите к оформлению заказа и заполните необходимые данные. После подтверждения заказа с вами свяжется менеджер.',
    },
    {
      question: 'Какие способы оплаты доступны?',
      answer: 'Мы принимаем оплату банковскими картами (Visa, MasterCard, МИР), через ЮKassa (электронные кошельки, интернет-банк) и наличными при получении. УТОЧНИТЬ',
    },
    {
      question: 'Как осуществляется доставка?',
      answer: 'Доставка осуществляется по всей России курьерскими службами. Срок доставки зависит от вашего региона и обычно составляет 3-7 рабочих дней.',
    },
    {
      question: 'Можно ли вернуть товар?',
      answer: 'Да, вы можете вернуть товар в течение 14 дней с момента покупки при условии сохранения товарного вида и упаковки.',
    },
    {
      question: 'Есть ли гарантия на товары?',
      answer: 'На все товары предоставляется гарантия от производителя. Срок гарантии указан в описании каждого товара.',
    },
    {
      question: 'Как отследить заказ?',
      answer: 'После отправки заказа вам на email придет трек-номер для отслеживания. Также вы можете отследить заказ в личном кабинете в разделе "Мои заказы".',
    },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-12">
        <h1 className="text-4xl font-bold mb-8 text-center text-gray-800">Часто задаваемые вопросы</h1>
        
        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold mb-2 text-blue-600">{faq.question}</h2>
              <p className="text-gray-700">{faq.answer}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  )
}














