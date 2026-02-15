import db from './db';
import { Product } from '@/types';

export interface ProductFilters {
  category_id?: number;
  brand?: string;
  min_price?: number;
  max_price?: number;
  is_new?: boolean;
  is_sale?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}

// Асинхронная версия
export async function getProducts(filters: ProductFilters = {}): Promise<Product[]> {
  let query = 'SELECT * FROM products WHERE TRUE';
  const params: any[] = [];

  if (filters.category_id) {
    query += ' AND category_id = ?';
    params.push(filters.category_id);
  }

  if (filters.brand) {
    query += ' AND brand = ?';
    params.push(filters.brand);
  }

  if (filters.min_price) {
    query += ' AND price >= ?';
    params.push(filters.min_price);
  }

  if (filters.max_price) {
    query += ' AND price <= ?';
    params.push(filters.max_price);
  }

  if (filters.is_new !== undefined) {
    query += ' AND is_new = ?';
    params.push(filters.is_new); // PostgreSQL использует BOOLEAN, передаем true/false
  }

  if (filters.is_sale !== undefined) {
    query += ' AND is_sale = ?';
    params.push(filters.is_sale); // PostgreSQL использует BOOLEAN, передаем true/false
  }

  if (filters.search) {
    query += ' AND (name ILIKE ? OR description ILIKE ?)';
    const searchTerm = `%${filters.search}%`;
    params.push(searchTerm, searchTerm);
  }

  query += ' ORDER BY created_at DESC';

  if (filters.limit) {
    query += ' LIMIT ?';
    params.push(filters.limit);
    if (filters.offset) {
      query += ' OFFSET ?';
      params.push(filters.offset);
    }
  }

  const products = await db.prepare(query).allAsync(...params) as any[];
  return products.map(p => ({
    ...p,
    is_new: Boolean(p.is_new),
    is_sale: Boolean(p.is_sale),
  }));
}

export async function getProductById(id: number): Promise<Product | null> {
  const product = await db.prepare('SELECT * FROM products WHERE id = ?').getAsync(id) as any;
  if (!product) return null;
  return {
    ...product,
    is_new: Boolean(product.is_new),
    is_sale: Boolean(product.is_sale),
  };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const product = await db.prepare('SELECT * FROM products WHERE slug = ?').getAsync(slug) as any;
  if (!product) return null;
  return {
    ...product,
    is_new: Boolean(product.is_new),
    is_sale: Boolean(product.is_sale),
  };
}

export async function getBrands(): Promise<string[]> {
  const brands = await db.prepare('SELECT DISTINCT brand FROM products WHERE brand IS NOT NULL').allAsync();
  return brands.map((b: any) => b.brand).filter(Boolean);
}
