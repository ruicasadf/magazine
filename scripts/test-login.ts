/**
 * Тестовый скрипт для проверки логина администратора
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

async function testLogin() {
  try {
    console.log('🔐 Тестирование логина администратора...\n');

    const email = 'admin@dekaspri.ru';
    const password = 'admin123';

    // Получаем пользователя
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      console.log('❌ Пользователь не найден');
      return;
    }

    const user = result.rows[0];
    console.log('✅ Пользователь найден:');
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Имя: ${user.name}`);
    console.log(`   Роль: ${user.role}`);
    console.log(`   2FA: ${user.two_factor_enabled ? 'Включена' : 'Выключена'}\n`);

    // Проверяем пароль
    const passwordMatch = bcrypt.compareSync(password, user.password);
    console.log(`🔑 Проверка пароля: ${passwordMatch ? '✅ Совпадает' : '❌ Не совпадает'}\n`);

    if (passwordMatch) {
      console.log('✅ Логин должен работать!');
      console.log('\n📋 Используйте эти данные для входа:');
      console.log(`   Email: admin@dekaspri.ru`);
      console.log(`   Пароль: admin123\n`);
      
      if (user.two_factor_enabled) {
        console.log('⚠️  Внимание: У вас включена 2FA!');
        console.log('   После ввода пароля потребуется код из приложения аутентификации.\n');
      }
    } else {
      console.log('❌ Пароль не совпадает!');
      console.log('   Возможно, пароль был изменен.\n');
    }

  } catch (error: any) {
    console.error('❌ Ошибка:', error.message);
  } finally {
    await pool.end();
  }
}

testLogin();

