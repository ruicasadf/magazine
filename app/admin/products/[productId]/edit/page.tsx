'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface MediaItem {
  url: string
  type: 'image' | 'video'
}

export default function EditProductPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.productId as string
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [media, setMedia] = useState<MediaItem[]>([])
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    price: '',
    old_price: '',
    category_id: '',
    brand: '',
    images: '',
    stock: '',
    is_new: false,
    is_sale: false,
  })

  useEffect(() => {
    fetchCategories()
    fetchProduct()
  }, [productId])

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories')
      if (res.ok) {
        const data = await res.json()
        setCategories(data.categories)
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/admin/products/${productId}`)
      if (res.ok) {
        const data = await res.json()
        const product = data.product

        let mediaFromImages: MediaItem[] = []
        if (product.images) {
          try {
            const parsed = JSON.parse(product.images as string)
            if (Array.isArray(parsed)) {
              mediaFromImages = parsed.map((url: string) => ({
                url,
                type: url.match(/\.(mp4|webm|ogg)$/i) ? 'video' : 'image',
              }))
            } else if (typeof parsed === 'string') {
              mediaFromImages = [{
                url: parsed,
                type: parsed.match(/\.(mp4|webm|ogg)$/i) ? 'video' : 'image',
              }]
            }
          } catch {
            if (typeof product.images === 'string') {
              mediaFromImages = [{
                url: product.images,
                type: product.images.match(/\.(mp4|webm|ogg)$/i) ? 'video' : 'image',
              }]
            }
          }
        }
        setMedia(mediaFromImages)

        setFormData({
          name: product.name || '',
          slug: product.slug || '',
          description: product.description || '',
          price: product.price?.toString() || '',
          old_price: product.old_price?.toString() || '',
          category_id: product.category_id?.toString() || '',
          brand: product.brand || '',
          images: product.images || '',
          stock: product.stock?.toString() || '',
          is_new: product.is_new || false,
          is_sale: product.is_sale || false,
        })
      }
    } catch (error) {
      console.error('Error fetching product:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          // сохраняем медиа как JSON-строку в поле images
          images: media.length ? JSON.stringify(media.map(m => m.url)) : formData.images || null,
          price: parseFloat(formData.price),
          old_price: formData.old_price ? parseFloat(formData.old_price) : null,
          category_id: formData.category_id ? parseInt(formData.category_id) : null,
          stock: parseInt(formData.stock) || 0,
        }),
      })

      if (res.ok) {
        toast.success('Товар успешно обновлен')
        router.push('/admin/products')
      } else {
        const data = await res.json()
        toast.error(data.error || 'Ошибка при обновлении товара')
      }
    } catch (error) {
      toast.error('Произошла ошибка')
    } finally {
      setLoading(false)
    }
  }

  const handleFilesUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return

    try {
      for (const file of Array.from(files)) {
        const fd = new FormData()
        fd.append('file', file)

        const res = await fetch('/api/upload', {
          method: 'POST',
          body: fd,
        })

        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          toast.error(data.error || `Ошибка загрузки файла ${file.name}`)
          continue
        }

        const data = await res.json()
        const url = data.url as string
        const isVideo = url.match(/\.(mp4|webm|ogg)$/i)

        setMedia(prev => [...prev, { url, type: isVideo ? 'video' : 'image' }])
      }

      toast.success('Файлы успешно загружены')
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Ошибка при загрузке файлов')
    }
  }

  const handleRemoveMedia = (url: string) => {
    setMedia(prev => prev.filter(m => m.url !== url))
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Редактировать товар</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Название *</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">URL (slug) *</label>
          <input
            type="text"
            required
            value={formData.slug}
            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Описание</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={5}
            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Цена *</label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Старая цена</label>
            <input
              type="number"
              step="0.01"
              value={formData.old_price}
              onChange={(e) => setFormData({ ...formData, old_price: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Категория</label>
            <select
              value={formData.category_id}
              onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Выберите категорию</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Бренд</label>
            <input
              type="text"
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Фото / видео товара</label>
            <div className="space-y-2">
              <input
                type="file"
                multiple
                accept="image/*,video/mp4,video/webm,video/ogg"
                onChange={(e) => handleFilesUpload(e.target.files)}
                className="w-full text-sm"
              />
              <p className="text-xs text-gray-500">
                Можно загрузить несколько файлов. Поддерживаются изображения (JPG, PNG, WebP, GIF) и видео (MP4, WebM, OGG).
              </p>
              {media.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {media.map(item => (
                    <div key={item.url} className="relative border rounded overflow-hidden bg-gray-50">
                      {item.type === 'image' ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={item.url} alt="" className="w-full h-20 object-cover" />
                      ) : (
                        <div className="w-full h-20 flex items-center justify-center text-xs text-gray-600 px-1 text-center">
                          Видео
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveMedia(item.url)}
                        className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                        aria-label="Удалить файл"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Остаток на складе *</label>
            <input
              type="number"
              required
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex space-x-4">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.is_new}
              onChange={(e) => setFormData({ ...formData, is_new: e.target.checked })}
              className="rounded"
            />
            <span>Новинка</span>
          </label>
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.is_sale}
              onChange={(e) => setFormData({ ...formData, is_sale: e.target.checked })}
              className="rounded"
            />
            <span>Акция</span>
          </label>
        </div>

        <div className="flex space-x-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition"
          >
            {loading ? 'Сохранение...' : 'Сохранить изменения'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-300 transition"
          >
            Отмена
          </button>
        </div>
      </form>
    </div>
  )
}













