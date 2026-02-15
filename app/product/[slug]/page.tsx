'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { ShoppingCart, Plus, Minus } from 'lucide-react'
import { Product } from '@/types'
import { parseProductMedia, isVideoSource } from '@/lib/media'
import { addToCart } from '@/lib/cart'
import toast from 'react-hot-toast'

export default function ProductPage() {
  const params = useParams()
  const slug = params.slug as string
  const [product, setProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    fetchProduct()
  }, [slug])

  const fetchProduct = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/products/${slug}`)
      if (res.ok) {
        const data = await res.json()
        setProduct(data.product)
        // сбрасываем активное изображение при смене товара
        setActiveIndex(0)
      }
    } catch (error) {
      console.error('Error fetching product:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    if (!product) return
    if (quantity > product.stock) {
      toast.error('Недостаточно товара на складе')
      return
    }
    addToCart(product, quantity)
    toast.success('Товар добавлен в корзину')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div>Загрузка...</div>
        </main>
        <Footer />
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Товар не найден</h2>
            <Link href="/catalog" className="text-blue-600 hover:text-blue-800">
              Вернуться в каталог
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const images = parseProductMedia(product.images)
  const hasMedia = images.length > 0
  const activeUrl = hasMedia ? images[Math.min(activeIndex, images.length - 1)] : null
  const activeIsVideo = activeUrl ? isVideoSource(activeUrl) : false

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="relative bg-gray-100">
              <div className="relative h-96">
                {activeUrl ? (
                  activeIsVideo ? (
                    <video
                      src={activeUrl}
                      controls
                      className="w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <Image
                      src={activeUrl}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                  )
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    Нет изображений
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="border-t bg-white/80 backdrop-blur-sm">
                  <div className="flex gap-2 overflow-x-auto px-3 py-2">
                      {images.map((url, index) => {
                      const isVideo = isVideoSource(url)
                      const isActive = index === activeIndex

                      return (
                        <button
                          key={url + index}
                          type="button"
                          onClick={() => setActiveIndex(index)}
                          className={`relative flex-shrink-0 w-20 h-20 rounded border overflow-hidden ${
                            isActive ? 'border-blue-500 ring-2 ring-blue-300' : 'border-gray-200'
                          }`}
                        >
                          {isVideo ? (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-700 bg-gray-100 px-1 text-center">
                              Видео
                            </div>
                          ) : (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={url} alt="" className="w-full h-full object-cover" />
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <h1 className="text-3xl font-bold mb-4 text-gray-800">{product.name}</h1>
            
            <div className="mb-4">
              <div className="flex items-center space-x-4 mb-2">
                <span className="text-3xl font-bold text-blue-600">{product.price} ₽</span>
                {product.old_price && (
                  <span className="text-xl text-gray-500 line-through">{product.old_price} ₽</span>
                )}
              </div>
              {product.is_sale && (
                <span className="inline-block bg-red-500 text-white px-3 py-1 rounded text-sm font-semibold">
                  Скидка {product.old_price ? Math.round((1 - product.price / product.old_price) * 100) : 0}%
                </span>
              )}
            </div>

            <div className="mb-6">
              <p className="text-gray-700 mb-4">{product.description || 'Описание товара отсутствует'}</p>
              <div className="space-y-2 text-sm text-gray-600">
                {product.brand && <p><strong>Бренд:</strong> {product.brand}</p>}
                <p>
                  <strong>Наличие:</strong>{' '}
                  <span className={product.stock > 0 ? 'text-green-600' : 'text-red-600'}>
                    {product.stock > 0 ? `В наличии (${product.stock} шт.)` : 'Нет в наличии'}
                  </span>
                </p>
              </div>
            </div>

            <div className="border-t pt-6">
              <div className="flex items-center space-x-4 mb-6">
                <span className="font-semibold">Количество:</span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="bg-gray-200 p-2 rounded hover:bg-gray-300"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-semibold">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                    className="bg-gray-200 p-2 rounded hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition flex items-center justify-center space-x-2"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Добавить в корзину</span>
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}













