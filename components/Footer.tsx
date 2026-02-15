import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-blue-900 text-white mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">Де-каспри</h3>
            <p className="text-blue-200">
              Интернет-магазин для зимней рыбалки. Всё необходимое в одном месте.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Покупателям</h4>
            <ul className="space-y-2 text-blue-200">
              <li><Link href="/catalog" className="hover:text-white">Каталог</Link></li>
              <li><Link href="/delivery" className="hover:text-white">Доставка</Link></li>
              <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
              <li><Link href="/contacts" className="hover:text-white">Контакты</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Информация</h4>
            <ul className="space-y-2 text-blue-200">
              <li><Link href="/about" className="hover:text-white">О нас</Link></li>
              <li><Link href="/return" className="hover:text-white">Возврат товара</Link></li>
              <li><Link href="/privacy" className="hover:text-white">Политика конфиденциальности</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Контакты</h4>
            <ul className="space-y-2 text-blue-200">
              <li>Email: de_caspri@gmail.com</li>
              <li>Телефон: +7 (914) 674-30-01</li>
              <li>Режим работы: Пн-Вс 9:00-21:00</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-blue-800 mt-8 pt-8 text-center text-blue-200">
          <p>&copy; 2024 Де-каспри. Все права защищены.</p>
        </div>
      </div>
    </footer>
  )
}














