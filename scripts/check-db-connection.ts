/**
 * Скрипт для проверки подключения к PostgreSQL
 */

import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config({ path: '.env.local' });

async function checkConnection() {
  console.log('🔍 Проверка подключения к PostgreSQL...\n');

  const config = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'dekaspri',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
  };

  console.log('📋 Настройки подключения:');
  console.log(`   Host: ${config.host}`);
  console.log(`   Port: ${config.port}`);
  console.log(`   Database: ${config.database}`);
  console.log(`   User: ${config.user}`);
  console.log(`   Password: ${config.password ? '***' : '(не указан)'}\n`);

  const pool = new Pool(config);

  try {
    // Проверка подключения
    const result = await pool.query('SELECT NOW()');
    console.log('✅ Подключение к PostgreSQL успешно!');
    console.log(`   Время сервера: ${result.rows[0].now}\n`);

    // Проверка существования таблиц
    const tablesCheck = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    const tables = tablesCheck.rows.map((r: any) => r.table_name);
    console.log(`📊 Найдено таблиц: ${tables.length}`);
    
    if (tables.length === 0) {
      console.log('⚠️  Таблицы не найдены!');
      console.log('   Выполните: psql -U postgres -d dekaspri -f schema.sql\n');
    } else {
      console.log('   Таблицы:', tables.join(', '), '\n');
    }

    // Проверка администратора
    if (tables.includes('users')) {
      const adminCheck = await pool.query(
        'SELECT id, email, name, role FROM users WHERE email = $1',
        ['admin@dekaspri.ru']
      );

      if (adminCheck.rows.length > 0) {
        const admin = adminCheck.rows[0];
        console.log('✅ Администратор найден:');
        console.log(`   Email: ${admin.email}`);
        console.log(`   Имя: ${admin.name}`);
        console.log(`   Роль: ${admin.role}\n`);
      } else {
        console.log('⚠️  Администратор не найден!');
        console.log('   Будет создан при первом запуске приложения.\n');
      }
    }

  } catch (error: any) {
    console.error('❌ Ошибка подключения:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.error('\n💡 Решение:');
      console.error('   1. Убедитесь, что PostgreSQL запущен');
      console.error('   2. Проверьте настройки в .env.local');
      console.error('   3. Проверьте, что порт 5432 доступен\n');
    } else if (error.code === '3D000') {
      console.error('\n💡 Решение:');
      console.error('   Создайте базу данных:');
      console.error('   psql -U postgres');
      console.error('   CREATE DATABASE dekaspri;');
      console.error('   \\q\n');
    } else if (error.code === '28P01') {
      console.error('\n💡 Решение:');
      console.error('   Неверный пароль. Проверьте DB_PASSWORD в .env.local\n');
    } else if (error.code === '42P01') {
      console.error('\n💡 Решение:');
      console.error('   Таблицы не созданы. Выполните:');
      console.error('   psql -U postgres -d dekaspri -f schema.sql\n');
    }
    
    process.exit(1);
  } finally {
    await pool.end();
  }
}

checkConnection();









