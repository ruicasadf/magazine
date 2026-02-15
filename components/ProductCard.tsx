'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Product } from '@/types'
import { parseProductMedia, isVideoSource } from '@/lib/media'
import { ShoppingCart } from 'lucide-react'
import { addToCart } from '@/lib/cart'
import toast from 'react-hot-toast'

interface ProductCardProps {
  product: Product
}

export default function ProductCard({ product }: ProductCardProps) {
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    addToCart(product, 1)
    toast.success('Товар добавлен в корзину')
  }

  const images = parseProductMedia(product.images)
  const first = images[0]
  const isVideo = first ? isVideoSource(first) : false

  return (
    <Link href={`/product/${product.slug}`} className="group">
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition">
        <div className="relative h-48 bg-gray-100">
          {first ? (
            isVideo ? (
              <div className="w-full h-full flex items-center justify-center text-xs text-gray-700 px-2 text-center">
                Видео товара
              </div>
            ) : (
              <Image
                src={first}
                alt={product.name}
                fill
                className="object-cover group-hover:scale-105 transition"
              />
            )
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              Нет изображения
            </div>
          )}
          {product.is_new && (
            <span className="absolute top-2 left-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-semibold">
              Новинка
            </span>
          )}
          {product.is_sale && (
            <span className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold">
              Скидка
            </span>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-gray-800 mb-2 line-clamp-2">{product.name}</h3>
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-xl font-bold text-blue-600">{product.price} ₽</span>
              {product.old_price && (
                <span className="text-sm text-gray-500 line-through ml-2">{product.old_price} ₽</span>
              )}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {product.stock > 0 ? `В наличии (${product.stock})` : 'Нет в наличии'}
            </span>
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </Link>
  )
}













