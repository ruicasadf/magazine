/**
 * Скрипт миграции данных из JSON файла в PostgreSQL
 * 
 * Использование:
 * 1. Убедитесь, что PostgreSQL запущен и база данных создана
 * 2. Настройте переменные окружения в .env.local
 * 3. Запустите: npx tsx scripts/migrate-to-postgres.ts
 */

import { Pool } from 'pg';
import fs from 'fs';
import path from 'path';
import * as dotenv from 'dotenv';

// Загружаем переменные окружения
dotenv.config({ path: '.env.local' });

const dbPath = path.join(process.cwd(), 'data.json');

interface Database {
  users: any[];
  categories: any[];
  products: any[];
  orders: any[];
  order_items: any[];
}

// Подключение к PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'dekaspri',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

async function migrate() {
  try {
    console.log('🚀 Начало миграции данных из JSON в PostgreSQL...\n');

    // Проверяем существование файла data.json
    if (!fs.existsSync(dbPath)) {
      console.log('⚠️  Файл data.json не найден. Миграция не требуется.');
      return;
    }

    // Загружаем данные из JSON
    const jsonData = JSON.parse(fs.readFileSync(dbPath, 'utf-8')) as Database;
    console.log('✅ Данные загружены из data.json\n');

    // Миграция пользователей
    if (jsonData.users && jsonData.users.length > 0) {
      console.log(`📦 Миграция пользователей (${jsonData.users.length} записей)...`);
      for (const user of jsonData.users) {
        try {
          await pool.query(
            `INSERT INTO users (id, email, password, name, phone, role, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (id) DO NOTHING`,
            [
              user.id,
              user.email,
              user.password,
              user.name,
              user.phone || null,
              user.role || 'user',
              user.created_at || new Date().toISOString(),
            ]
          );
        } catch (error: any) {
          if (error.code !== '23505') { // Игнорируем ошибки дублирования
            console.error(`  ❌ Ошибка при миграции пользователя ${user.email}:`, error.message);
          }
        }
      }
      console.log('  ✅ Пользователи мигрированы\n');
    }

    // Миграция категорий
    if (jsonData.categories && jsonData.categories.length > 0) {
      console.log(`📦 Миграция категорий (${jsonData.categories.length} записей)...`);
      for (const category of jsonData.categories) {
        try {
          await pool.query(
            `INSERT INTO categories (id, name, slug, description, created_at)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (id) DO NOTHING`,
            [
              category.id,
              category.name,
              category.slug,
              category.description || null,
              category.created_at || new Date().toISOString(),
            ]
          );
        } catch (error: any) {
          if (error.code !== '23505') {
            console.error(`  ❌ Ошибка при миграции категории ${category.name}:`, error.message);
          }
        }
      }
      console.log('  ✅ Категории мигрированы\n');
    }

    // Миграция товаров
    if (jsonData.products && jsonData.products.length > 0) {
      console.log(`📦 Миграция товаров (${jsonData.products.length} записей)...`);
      for (const product of jsonData.products) {
        try {
          await pool.query(
            `INSERT INTO products (id, name, slug, description, price, old_price, category_id, brand, images, stock, is_new, is_sale, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
             ON CONFLICT (id) DO NOTHING`,
            [
              product.id,
              product.name,
              product.slug,
              product.description || null,
              product.price,
              product.old_price || null,
              product.category_id || null,
              product.brand || null,
              product.images || null,
              product.stock || 0,
              Boolean(product.is_new),
              Boolean(product.is_sale),
              product.created_at || new Date().toISOString(),
            ]
          );
        } catch (error: any) {
          if (error.code !== '23505') {
            console.error(`  ❌ Ошибка при миграции товара ${product.name}:`, error.message);
          }
        }
      }
      console.log('  ✅ Товары мигрированы\n');
    }

    // Миграция заказов
    if (jsonData.orders && jsonData.orders.length > 0) {
      console.log(`📦 Миграция заказов (${jsonData.orders.length} записей)...`);
      for (const order of jsonData.orders) {
        try {
          await pool.query(
            `INSERT INTO orders (id, user_id, status, total_amount, payment_method, payment_status, delivery_address, delivery_city, delivery_postal_code, customer_name, customer_email, customer_phone, notes, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
             ON CONFLICT (id) DO NOTHING`,
            [
              order.id,
              order.user_id || null,
              order.status || 'pending',
              order.total_amount,
              order.payment_method || 'card',
              order.payment_status || 'pending',
              order.delivery_address,
              order.delivery_city,
              order.delivery_postal_code,
              order.customer_name,
              order.customer_email,
              order.customer_phone,
              order.notes || null,
              order.created_at || new Date().toISOString(),
            ]
          );
        } catch (error: any) {
          if (error.code !== '23505') {
            console.error(`  ❌ Ошибка при миграции заказа ${order.id}:`, error.message);
          }
        }
      }
      console.log('  ✅ Заказы мигрированы\n');
    }

    // Миграция элементов заказа
    if (jsonData.order_items && jsonData.order_items.length > 0) {
      console.log(`📦 Миграция элементов заказа (${jsonData.order_items.length} записей)...`);
      for (const item of jsonData.order_items) {
        try {
          await pool.query(
            `INSERT INTO order_items (id, order_id, product_id, quantity, price)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (id) DO NOTHING`,
            [
              item.id,
              item.order_id,
              item.product_id || null,
              item.quantity,
              item.price,
            ]
          );
        } catch (error: any) {
          if (error.code !== '23505') {
            console.error(`  ❌ Ошибка при миграции элемента заказа ${item.id}:`, error.message);
          }
        }
      }
      console.log('  ✅ Элементы заказа мигрированы\n');
    }

    // Сброс последовательностей для правильной генерации ID
    console.log('🔄 Сброс последовательностей ID...');
    await pool.query("SELECT setval('users_id_seq', (SELECT MAX(id) FROM users))");
    await pool.query("SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories))");
    await pool.query("SELECT setval('products_id_seq', (SELECT MAX(id) FROM products))");
    await pool.query("SELECT setval('orders_id_seq', (SELECT MAX(id) FROM orders))");
    await pool.query("SELECT setval('order_items_id_seq', (SELECT MAX(id) FROM order_items))");
    console.log('  ✅ Последовательности обновлены\n');

    console.log('✅ Миграция завершена успешно!');
  } catch (error) {
    console.error('❌ Ошибка при миграции:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Запуск миграции
migrate();

