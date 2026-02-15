import Link from 'next/link'
import { getProducts } from '@/lib/products'
import ProductCard from '@/components/ProductCard'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

export default async function Home() {
  // Показываем реальные товары из каталога:
  // - блок "Новинки" — по флагу is_new
  // - блок "Акции" — по флагу is_sale
  // - если флаги не выставлены, всё равно подстраховываемся и берём
  //   несколько последних товаров, чтобы главная не была пустой
  const [newProductsRaw, saleProductsRaw, latestProducts] = await Promise.all([
    getProducts({ is_new: true, limit: 8 }),
    getProducts({ is_sale: true, limit: 8 }),
    getProducts({ limit: 8 }),
  ])

  const newProducts = newProductsRaw.length > 0 ? newProductsRaw : latestProducts.slice(0, 4)
  const saleProducts = saleProductsRaw.length > 0 ? saleProductsRaw : latestProducts.slice(0, 4)

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20">
          <div className="container mx-auto px-4 text-center">
            <h1 className="text-5xl font-bold mb-4">Добро пожаловать в Де-каспри</h1>
            <p className="text-xl mb-8">Всё для зимней рыбалки в одном месте</p>
            <Link
              href="/catalog"
              className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition"
            >
              Перейти в каталог
            </Link>
          </div>
        </section>

        {/* Новинки – показываем только если есть реальные товары в каталоге */}
        {newProducts.length > 0 && (
          <section className="py-12 container mx-auto px-4">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-800">Новинки</h2>
              <Link href="/catalog?filter=new" className="text-blue-600 hover:text-blue-800 font-semibold">
                Смотреть все →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {/* Акции – показываем только если есть реальные товары в каталоге */}
        {saleProducts.length > 0 && (
          <section className="py-12 bg-blue-50">
            <div className="container mx-auto px-4">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-bold text-gray-800">Акции и скидки</h2>
                <Link href="/catalog?filter=sale" className="text-blue-600 hover:text-blue-800 font-semibold">
                  Смотреть все →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {saleProducts.map(product => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Преимущества */}
        <section className="py-12 container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-4xl mb-4">🚚</div>
              <h3 className="text-xl font-semibold mb-2">Быстрая доставка</h3>
              <p className="text-gray-600">Доставка по всей России</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">💳</div>
              <h3 className="text-xl font-semibold mb-2">Безопасная оплата</h3>
              <p className="text-gray-600">Различные способы оплаты</p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-4">↩️</div>
              <h3 className="text-xl font-semibold mb-2">Возврат товара</h3>
              <p className="text-gray-600">Гарантия возврата в течение 14 дней</p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}













