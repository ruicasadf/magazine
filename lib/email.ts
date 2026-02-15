import nodemailer from 'nodemailer';
import { Order, OrderItem } from '@/types';

// Конфигурация SMTP с поддержкой российских серверов
const getSMTPConfig = () => {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587');
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  
  // Автоматическое определение secure для популярных российских серверов
  const secureHosts = ['smtp.yandex.ru', 'smtp.mail.ru', 'smtp.rambler.ru', 'smtp.gmail.com'];
  const isSecureHost = secureHosts.some(secureHost => host?.includes(secureHost));
  const useSecure = secure || isSecureHost;

  // Настройки по умолчанию для Mail.ru (рекомендуется для России)
  const defaultHost = process.env.SMTP_HOST || 'smtp.mail.ru';
  const defaultPort = port || 465;

  return {
    host: defaultHost,
    port: defaultPort,
    secure: useSecure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    // Дополнительные настройки для надежности
    tls: {
      rejectUnauthorized: false, // Для самоподписанных сертификатов (можно убрать в production)
    },
  };
};

const transporter = nodemailer.createTransport(getSMTPConfig());

// Проверка подключения к SMTP (опционально, для диагностики)
export async function verifySMTPConnection(): Promise<boolean> {
  try {
    await transporter.verify();
    console.log('SMTP подключение успешно');
    return true;
  } catch (error) {
    console.error('Ошибка подключения к SMTP:', error);
    return false;
  }
}

export async function sendOrderNotification(order: Order, items: OrderItem[]) {
  const adminEmail = process.env.ADMIN_EMAIL || 'urijhornin@gmail.com';

  const itemsList = items.map(item => {
    return `
      - ${item.product?.name || 'Товар'} (ID: ${item.product_id})
        Количество: ${item.quantity}
        Цена за единицу: ${item.price} руб.
        Сумма: ${item.price * item.quantity} руб.
    `;
  }).join('\n');

  const emailContent = `
Новый заказ #${order.id}

Информация о покупателе:
- Имя: ${order.customer_name}
- Email: ${order.customer_email}
- Телефон: ${order.customer_phone}

Адрес доставки:
- Город: ${order.delivery_city}
- Индекс: ${order.delivery_postal_code}
- Адрес: ${order.delivery_address}

Способ оплаты: ${order.payment_method}
Статус оплаты: ${order.payment_status}

Товары:
${itemsList}

Общая сумма: ${order.total_amount} руб.

${order.notes ? `Примечания: ${order.notes}` : ''}

Дата заказа: ${new Date(order.created_at).toLocaleString('ru-RU')}
  `;

  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: adminEmail,
      subject: `Новый заказ #${order.id} - Де-каспри`,
      text: emailContent,
      html: emailContent.replace(/\n/g, '<br>'),
    });
    return true;
  } catch (error) {
    console.error('Ошибка отправки email:', error);
    return false;
  }
}

export async function sendPasswordResetEmail(email: string, resetToken: string, userName?: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const resetUrl = `${baseUrl}/reset-password?token=${resetToken}`;

  const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #2563eb; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; background-color: #f9fafb; }
    .button { display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
    .warning { color: #dc2626; font-size: 14px; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Восстановление пароля</h1>
    </div>
    <div class="content">
      <p>Здравствуйте${userName ? `, ${userName}` : ''}!</p>
      <p>Вы запросили восстановление пароля для вашего аккаунта в интернет-магазине "Де-каспри".</p>
      <p>Для восстановления пароля перейдите по ссылке ниже:</p>
      <p style="text-align: center;">
        <a href="${resetUrl}" class="button">Восстановить пароль</a>
      </p>
      <p>Или скопируйте и вставьте эту ссылку в браузер:</p>
      <p style="word-break: break-all; color: #2563eb;">${resetUrl}</p>
      <p class="warning">
        <strong>Важно:</strong> Ссылка действительна в течение 1 часа. Если вы не запрашивали восстановление пароля, проигнорируйте это письмо.
      </p>
    </div>
    <div class="footer">
      <p>Это письмо отправлено автоматически. Пожалуйста, не отвечайте на него.</p>
      <p>&copy; ${new Date().getFullYear()} Де-каспри. Все права защищены.</p>
    </div>
  </div>
</body>
</html>
  `;

  const textContent = `
Восстановление пароля

Здравствуйте${userName ? `, ${userName}` : ''}!

Вы запросили восстановление пароля для вашего аккаунта в интернет-магазине "Де-каспри".

Для восстановления пароля перейдите по ссылке:
${resetUrl}

Важно: Ссылка действительна в течение 1 часа. Если вы не запрашивали восстановление пароля, проигнорируйте это письмо.

Это письмо отправлено автоматически. Пожалуйста, не отвечайте на него.
  `;

  try {
    await transporter.sendMail({
      from: process.env.SMTP_USER,
      to: email,
      subject: 'Восстановление пароля - Де-каспри',
      text: textContent,
      html: htmlContent,
    });
    return true;
  } catch (error) {
    console.error('Ошибка отправки email для восстановления пароля:', error);
    return false;
  }
}


