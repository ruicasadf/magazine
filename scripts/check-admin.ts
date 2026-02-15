/**
 * Скрипт для проверки и создания администратора
 */

import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'dekaspri',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

async function checkAdmin() {
  try {
    console.log('🔍 Проверка подключения к базе данных...\n');

    // Проверяем подключение
    await pool.query('SELECT 1');
    console.log('✅ Подключение к базе данных успешно\n');

    // Проверяем существование администратора
    const adminCheck = await pool.query(
      'SELECT id, email, name, role, two_factor_enabled FROM users WHERE email = $1',
      ['admin@dekaspri.ru']
    );

    if (adminCheck.rows.length === 0) {
      console.log('⚠️  Администратор не найден. Создаю...\n');
      
      const hashedPassword = bcrypt.hashSync('admin123', 10);
      await pool.query(
        'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4)',
        ['admin@dekaspri.ru', hashedPassword, 'Администратор', 'admin']
      );
      
      console.log('✅ Администратор создан успешно!\n');
    } else {
      const admin = adminCheck.rows[0];
      console.log('✅ Администратор найден:');
      console.log(`   Email: ${admin.email}`);
      console.log(`   Имя: ${admin.name}`);
      console.log(`   Роль: ${admin.role}`);
      console.log(`   2FA включена: ${admin.two_factor_enabled ? 'Да' : 'Нет'}\n`);
    }

    console.log('📋 Учетные данные для входа:');
    console.log('   Email: admin@dekaspri.ru');
    console.log('   Пароль: admin123\n');

  } catch (error: any) {
    console.error('❌ Ошибка:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Убедитесь, что PostgreSQL запущен и доступен');
      console.error('💡 Проверьте настройки в .env.local:');
      console.error('   DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD');
    } else if (error.code === '3D000') {
      console.error('\n💡 База данных не существует. Создайте её:');
      console.error('   CREATE DATABASE dekaspri;');
    } else if (error.code === '42P01') {
      console.error('\n💡 Таблица users не существует. Выполните схему:');
      console.error('   psql -U postgres -d dekaspri -f schema.sql');
    }
    process.exit(1);
  } finally {
    await pool.end();
  }
}

checkAdmin();

