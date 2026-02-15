import { NextRequest, NextResponse } from 'next/server'
import { getProducts, getBrands } from '@/lib/products'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const filters = {
    category_id: searchParams.get('category_id') ? parseInt(searchParams.get('category_id')!) : undefined,
    brand: searchParams.get('brand') || undefined,
    min_price: searchParams.get('min_price') ? parseFloat(searchParams.get('min_price')!) : undefined,
    max_price: searchParams.get('max_price') ? parseFloat(searchParams.get('max_price')!) : undefined,
    is_new: searchParams.get('is_new') === 'true',
    is_sale: searchParams.get('is_sale') === 'true',
    search: searchParams.get('search') || undefined,
    limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
    offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : undefined,
  }

  // Удаляем undefined значения
  Object.keys(filters).forEach(key => {
    if (filters[key as keyof typeof filters] === undefined) {
      delete filters[key as keyof typeof filters]
    }
  })

  const products = await getProducts(filters)
  const brands = await getBrands()

  return NextResponse.json({ products, brands })
}








