import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

const DEMO_PRODUCT_SLUGS = [
  'udochka-zimnyaya-moroz',
  'katushka-bezynertsionnaya-veter',
  'leska-morozostoykaya-02mm',
];

const shouldSeedDemoProducts = process.env.SEED_DEMO_PRODUCTS === 'true';

// Подключение к PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'dekaspri',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Обработка ошибок подключения
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
  // Не завершаем процесс в development, только логируем
  if (process.env.NODE_ENV === 'production') {
    process.exit(-1);
  }
});

// Инициализация базы данных
export async function initDatabase() {
  try {
    // Проверяем существование администратора
    const adminCheck = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      ['admin@dekaspri.ru']
    );

    if (adminCheck.rows.length === 0) {
      const hashedPassword = bcrypt.hashSync('admin123', 10);
      await pool.query(
        'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4)',
        ['admin@dekaspri.ru', hashedPassword, 'Администратор', 'admin']
      );
      console.log('Администратор по умолчанию создан');
    }

    // Проверяем наличие категорий
    const categoriesCheck = await pool.query('SELECT COUNT(*) FROM categories');
    if (parseInt(categoriesCheck.rows[0].count) === 0) {
      const categories = [
        ['Удочки', 'udochki'],
        ['Катушки', 'katushki'],
        ['Лески', 'leski'],
        ['Крючки', 'kryuchki'],
        ['Приманки', 'primanki'],
        ['Одежда', 'odezhda'],
        ['Снаряжение', 'snaryazhenie'],
      ];

      for (const [name, slug] of categories) {
        await pool.query(
          'INSERT INTO categories (name, slug) VALUES ($1, $2)',
          [name, slug]
        );
      }
      console.log('Тестовые категории созданы');
    }

    // Удаляем тестовые товары, если они не нужны
    if (!shouldSeedDemoProducts) {
      await pool.query(
        'DELETE FROM products WHERE slug = ANY($1)',
        [DEMO_PRODUCT_SLUGS]
      );
    } else {
      // Проверяем наличие товаров (используем только для режима демо)
      const productsCheck = await pool.query('SELECT COUNT(*) FROM products');
      if (parseInt(productsCheck.rows[0].count) === 0) {
        const products = [
          [
            'Удочка зимняя "Мороз"',
            'udochka-zimnyaya-moroz',
            'Прочная зимняя удочка для подледной рыбалки',
            2500,
            3000,
            1,
            'FishingPro',
            '/images/product1.jpg',
            15,
            true,
            true,
          ],
          [
            'Катушка безынерционная "Ветер"',
            'katushka-bezynertsionnaya-veter',
            'Надежная катушка для зимней рыбалки',
            1800,
            null,
            2,
            'IceFishing',
            '/images/product2.jpg',
            20,
            true,
            false,
          ],
          [
            'Леска морозостойкая 0.2мм',
            'leska-morozostoykaya-02mm',
            'Высококачественная леска для зимней рыбалки',
            450,
            null,
            3,
            'WinterLine',
            '/images/product3.jpg',
            50,
            false,
            false,
          ],
        ];

        for (const product of products) {
          await pool.query(
            `INSERT INTO products (name, slug, description, price, old_price, category_id, brand, images, stock, is_new, is_sale)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
            product
          );
        }
        console.log('Тестовые товары созданы');
      }
    }
  } catch (error) {
    console.error('Ошибка инициализации базы данных:', error);
    throw error;
  }
}

// Простой парсер SQL для совместимости с текущим API
function parseQuery(query: string, params: any[]): { sql: string; values: any[] } {
  let sql = query;
  const values: any[] = [];
  let paramIndex = 0;

  // Заменяем ? на $1, $2, $3...
  sql = sql.replace(/\?/g, () => {
    paramIndex++;
    values.push(params[paramIndex - 1]);
    return `$${paramIndex}`;
  });

  return { sql, values };
}

// API для работы с БД, совместимый с текущим интерфейсом
// Все методы теперь возвращают промисы - используйте await
const dbApi = {
  prepare: (query: string) => {
    return {
      // Асинхронный метод (основной)
      get: async (...params: any[]): Promise<any> => {
        try {
          const { sql, values } = parseQuery(query, params);
          
          // Обработка COUNT(*)
          if (query.includes('COUNT(*)')) {
            const result = await pool.query(sql, values);
            if (result.rows.length > 0) {
              return { count: parseInt(result.rows[0].count || '0') };
            }
            return { count: 0 };
          }

          const result = await pool.query(sql, values);
          return result.rows[0] || null;
        } catch (error) {
          console.error('Database query error:', error);
          throw error;
        }
      },
      
      // Алиас для совместимости
      getAsync: async (...params: any[]): Promise<any> => {
        return dbApi.prepare(query).get(...params);
      },

      // Асинхронный метод (основной)
      run: async (...params: any[]): Promise<{ lastInsertRowid?: number }> => {
        try {
          const { sql, values } = parseQuery(query, params);
          
          if (query.includes('INSERT INTO')) {
            // Добавляем RETURNING id только если его еще нет
            const sqlWithReturning = sql.includes('RETURNING') 
              ? sql 
              : sql + ' RETURNING id';
            const result = await pool.query(sqlWithReturning, values);
            return { lastInsertRowid: result.rows[0]?.id };
          }
          
          await pool.query(sql, values);
          return {};
        } catch (error) {
          console.error('Database query error:', error);
          throw error;
        }
      },
      
      // Алиас для совместимости
      runAsync: async (...params: any[]): Promise<{ lastInsertRowid?: number }> => {
        return dbApi.prepare(query).run(...params);
      },

      // Асинхронный метод (основной)
      all: async (...params: any[]): Promise<any[]> => {
        try {
          // Для сложных запросов с JOIN используем нативный SQL
          let sql = query;
          const values: any[] = [];
          let paramIndex = 0;

          // Заменяем ? на $1, $2, $3...
          sql = sql.replace(/\?/g, () => {
            paramIndex++;
            values.push(params[paramIndex - 1]);
            return `$${paramIndex}`;
          });

          // Исправляем синтаксис для PostgreSQL
          // WHERE 1=1 AND ... -> WHERE TRUE AND ...
          sql = sql.replace(/WHERE\s+1=1/gi, 'WHERE TRUE');
          
          // LIKE с % -> ILIKE для case-insensitive поиска
          sql = sql.replace(/LIKE/gi, 'ILIKE');

          const result = await pool.query(sql, values);
          return result.rows;
        } catch (error) {
          console.error('Database query error:', error);
          throw error;
        }
      },
      
      // Алиас для совместимости
      allAsync: async (...params: any[]): Promise<any[]> => {
        return dbApi.prepare(query).all(...params);
      },
    };
  },
  exec: async (query: string): Promise<void> => {
    try {
      await pool.query(query);
    } catch (error) {
      console.error('Database exec error:', error);
      throw error;
    }
  },
  execAsync: async (query: string): Promise<void> => {
    return dbApi.exec(query);
  },
};

// Инициализация при первом импорте (асинхронно)
initDatabase().catch((error: any) => {
  console.error('Failed to initialize database:', error);
  if (error.code === 'ECONNREFUSED') {
    console.error('\n❌ ОШИБКА: Не удалось подключиться к PostgreSQL!');
    console.error('Проверьте:');
    console.error('1. PostgreSQL запущен?');
    console.error('2. Настройки в .env.local правильные?');
    console.error('3. База данных "dekaspri" создана?');
    console.error('\nДля создания БД выполните:');
    console.error('  psql -U postgres');
    console.error('  CREATE DATABASE dekaspri;');
    console.error('  \\q');
    console.error('\nЗатем выполните схему:');
    console.error('  psql -U postgres -d dekaspri -f schema.sql\n');
  } else if (error.code === '3D000') {
    console.error('\n❌ ОШИБКА: База данных "dekaspri" не существует!');
    console.error('Создайте её: CREATE DATABASE dekaspri;\n');
  } else if (error.code === '42P01') {
    console.error('\n❌ ОШИБКА: Таблицы не созданы!');
    console.error('Выполните схему: psql -U postgres -d dekaspri -f schema.sql\n');
  }
});

export default dbApi as any;
