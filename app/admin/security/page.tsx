'use client';

import { useState, useEffect } from 'react';
import { Shield, QrCode, Key, Download, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SecurityPage() {
  const [status, setStatus] = useState<{ enabled: boolean; backupCodesCount: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [setupMode, setSetupMode] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [disableCode, setDisableCode] = useState('');

  useEffect(() => {
    fetchStatus();
  }, []);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/user/2fa/status');
      if (res.ok) {
        const data = await res.json();
        setStatus(data);
      }
    } catch (error) {
      console.error('Error fetching 2FA status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSetup = async () => {
    try {
      const res = await fetch('/api/user/2fa/setup');
      if (res.ok) {
        const data = await res.json();
        setQrCode(data.qrCode);
        setSecret(data.secret);
        setSetupMode(true);
      } else {
        const error = await res.json();
        toast.error(error.error || 'Ошибка при настройке 2FA');
      }
    } catch (error) {
      toast.error('Ошибка при настройке 2FA');
    }
  };

  const handleConfirm = async () => {
    if (!verificationCode.trim() || verificationCode.trim().length < 6) {
      toast.error('Введите код из приложения аутентификации');
      return;
    }

    try {
      const res = await fetch('/api/user/2fa/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          secret: secret,
          code: verificationCode.trim(),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('2FA успешно настроена!');
        setBackupCodes(data.backupCodes);
        setSetupMode(false);
        setQrCode(null);
        setSecret(null);
        setVerificationCode('');
        fetchStatus();
      } else {
        toast.error(data.error || 'Неверный код');
      }
    } catch (error) {
      toast.error('Ошибка при подтверждении');
    }
  };

  const handleDisable = async () => {
    if (!disableCode.trim()) {
      toast.error('Введите код для отключения 2FA');
      return;
    }

    try {
      const res = await fetch('/api/user/2fa/disable', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: disableCode.trim(),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('2FA отключена');
        setDisableCode('');
        fetchStatus();
      } else {
        toast.error(data.error || 'Неверный код');
      }
    } catch (error) {
      toast.error('Ошибка при отключении 2FA');
    }
  };

  const downloadBackupCodes = () => {
    if (!backupCodes) return;
    
    const content = backupCodes.join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup-codes.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return <div>Загрузка...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Безопасность</h1>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Shield className="w-6 h-6 text-blue-600" />
            <div>
              <h2 className="text-xl font-semibold">Двухфакторная аутентификация</h2>
              <p className="text-gray-600 text-sm">
                {status?.enabled 
                  ? '2FA включена' 
                  : 'Добавьте дополнительный уровень защиты для вашего аккаунта'}
              </p>
            </div>
          </div>
          {status?.enabled && (
            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
              Активна
            </span>
          )}
        </div>

        {!setupMode && !status?.enabled && (
          <div>
            <p className="text-gray-700 mb-4">
              Двухфакторная аутентификация добавляет дополнительный уровень безопасности. 
              При входе потребуется код из приложения аутентификации.
            </p>
            <button
              onClick={handleSetup}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Настроить 2FA
            </button>
          </div>
        )}

        {setupMode && (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              <h3 className="font-semibold mb-2">Шаг 1: Отсканируйте QR-код</h3>
              <p className="text-sm text-gray-600 mb-4">
                Используйте приложение аутентификации (Google Authenticator, Authy и т.д.)
              </p>
              {qrCode && (
                <div className="flex justify-center mb-4">
                  <img src={qrCode} alt="QR Code" className="w-48 h-48" />
                </div>
              )}
              {secret && (
                <div className="mt-4">
                  <p className="text-sm text-gray-600 mb-2">Или введите ключ вручную:</p>
                  <code className="block bg-gray-100 p-2 rounded text-sm break-all">
                    {secret}
                  </code>
                </div>
              )}
            </div>

            <div>
              <h3 className="font-semibold mb-2">Шаг 2: Введите код подтверждения</h3>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-32 px-3 py-2 border rounded-lg text-center text-2xl tracking-widest"
                  maxLength={6}
                />
                <button
                  onClick={handleConfirm}
                  disabled={verificationCode.length < 6}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Подтвердить
                </button>
                <button
                  onClick={() => {
                    setSetupMode(false);
                    setQrCode(null);
                    setSecret(null);
                    setVerificationCode('');
                  }}
                  className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400"
                >
                  Отмена
                </button>
              </div>
            </div>
          </div>
        )}

        {status?.enabled && !setupMode && (
          <div className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                <strong>Резервных кодов осталось:</strong> {status.backupCodesCount}
              </p>
            </div>

            {backupCodes && backupCodes.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-blue-900">Резервные коды</h3>
                  <button
                    onClick={downloadBackupCodes}
                    className="text-blue-600 hover:text-blue-800 text-sm flex items-center space-x-1"
                  >
                    <Download className="w-4 h-4" />
                    <span>Скачать</span>
                  </button>
                </div>
                <p className="text-sm text-blue-800 mb-2">
                  Сохраните эти коды в безопасном месте. Они понадобятся, если вы потеряете доступ к приложению аутентификации.
                </p>
                <div className="bg-white p-3 rounded font-mono text-sm space-y-1">
                  {backupCodes.map((code, index) => (
                    <div key={index}>{code}</div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-2 text-red-600">Отключить 2FA</h3>
              <p className="text-sm text-gray-600 mb-3">
                Для отключения 2FA требуется код из приложения аутентификации
              </p>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={disableCode}
                  onChange={(e) => setDisableCode(e.target.value.replace(/\D/g, '').slice(0, 8))}
                  placeholder="Код подтверждения"
                  className="px-3 py-2 border rounded-lg"
                  maxLength={8}
                />
                <button
                  onClick={handleDisable}
                  disabled={disableCode.length < 6}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Отключить
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

