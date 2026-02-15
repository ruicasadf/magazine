-- Миграция: Добавление полей для двухфакторной аутентификации
-- Выполните этот скрипт, если таблица users уже создана

-- Добавляем поля для 2FA (если их еще нет)
DO $$ 
BEGIN
    -- Добавляем поле two_factor_enabled
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'two_factor_enabled'
    ) THEN
        ALTER TABLE users ADD COLUMN two_factor_enabled BOOLEAN DEFAULT false;
    END IF;

    -- Добавляем поле two_factor_secret
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'two_factor_secret'
    ) THEN
        ALTER TABLE users ADD COLUMN two_factor_secret VARCHAR(255);
    END IF;

    -- Добавляем поле two_factor_backup_codes
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'two_factor_backup_codes'
    ) THEN
        ALTER TABLE users ADD COLUMN two_factor_backup_codes TEXT;
    END IF;
END $$;

