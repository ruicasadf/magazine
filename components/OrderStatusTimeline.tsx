'use client'

import { CheckCircle2, Clock, Package, Truck, Home, XCircle } from 'lucide-react'

interface OrderStatusTimelineProps {
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
}

interface StatusStep {
  key: string
  label: string
  icon: React.ReactNode
  status: 'completed' | 'current' | 'pending' | 'cancelled'
}

export default function OrderStatusTimeline({ status }: OrderStatusTimelineProps) {
  const getSteps = (): StatusStep[] => {
    const allSteps: StatusStep[] = [
      {
        key: 'pending',
        label: 'Заказ создан',
        icon: <Clock className="w-5 h-5" />,
        status: 'pending',
      },
      {
        key: 'processing',
        label: 'В обработке',
        icon: <Package className="w-5 h-5" />,
        status: 'pending',
      },
      {
        key: 'shipped',
        label: 'Отправлен',
        icon: <Truck className="w-5 h-5" />,
        status: 'pending',
      },
      {
        key: 'delivered',
        label: 'Доставлен',
        icon: <Home className="w-5 h-5" />,
        status: 'pending',
      },
    ]

    if (status === 'cancelled') {
      return allSteps.map((step, index) => {
        const cancelledStep: StatusStep = {
          key: 'cancelled',
          label: 'Заказ отменен',
          icon: <XCircle className="w-5 h-5" />,
          status: 'cancelled',
        }
        // Показываем только первый шаг как отмененный
        if (index === 0) {
          return { ...step, status: 'cancelled' as const }
        }
        return { ...step, status: 'pending' as const }
      })
    }

    const statusOrder = ['pending', 'processing', 'shipped', 'delivered']
    const currentIndex = statusOrder.indexOf(status)

    return allSteps.map((step, index) => {
      if (index < currentIndex) {
        return { ...step, status: 'completed' as const }
      } else if (index === currentIndex) {
        return { ...step, status: 'current' as const }
      } else {
        return { ...step, status: 'pending' as const }
      }
    })
  }

  const steps = getSteps()

  const getStepStyles = (stepStatus: StatusStep['status']) => {
    switch (stepStatus) {
      case 'completed':
        return {
          container: 'bg-green-500 text-white',
          icon: 'text-white',
          line: 'bg-green-500',
          label: 'text-green-600 font-semibold',
        }
      case 'current':
        return {
          container: 'bg-blue-500 text-white ring-4 ring-blue-200 animate-pulse',
          icon: 'text-white',
          line: 'bg-gray-300',
          label: 'text-blue-600 font-bold',
        }
      case 'cancelled':
        return {
          container: 'bg-red-500 text-white',
          icon: 'text-white',
          line: 'bg-gray-300',
          label: 'text-red-600 font-semibold',
        }
      default:
        return {
          container: 'bg-gray-200 text-gray-400',
          icon: 'text-gray-400',
          line: 'bg-gray-300',
          label: 'text-gray-400',
        }
    }
  }

  return (
    <div className="w-full py-6">
      <div className="relative">
        {/* Фоновая линия */}
        <div className="absolute top-6 left-0 right-0 h-1 bg-gray-200 rounded-full -z-10" />
        
        {/* Активная линия (прогресс) */}
        <div 
          className="absolute top-6 left-0 h-1 bg-green-500 rounded-full transition-all duration-500 -z-10"
          style={{
            width: `${((steps.findIndex(s => s.status === 'current' || s.status === 'completed') + 1) / steps.length) * 100}%`,
          }}
        />
        
        <div className="relative flex justify-between items-start">
          {steps.map((step, index) => {
            const styles = getStepStyles(step.status)
            const isLast = index === steps.length - 1

            return (
              <div key={step.key} className="flex flex-col items-center flex-1 relative">
                {/* Иконка шага */}
                <div
                  className={`
                    relative z-10 w-12 h-12 rounded-full flex items-center justify-center
                    transition-all duration-300 transform hover:scale-110
                    ${styles.container}
                    ${step.status === 'current' ? 'shadow-lg shadow-blue-300' : step.status === 'completed' ? 'shadow-md shadow-green-300' : ''}
                  `}
                >
                  {step.status === 'completed' ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    step.icon
                  )}
                  
                  {/* Анимация для текущего шага */}
                  {step.status === 'current' && (
                    <>
                      <span className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-75" />
                      <span className="absolute inset-0 rounded-full bg-blue-200 animate-pulse" />
                    </>
                  )}
                </div>

                {/* Подпись */}
                <div className="mt-4 text-center max-w-[120px]">
                  <p
                    className={`
                      text-sm transition-colors duration-300
                      ${styles.label}
                    `}
                  >
                    {step.label}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Дополнительная информация о статусе */}
      <div className="mt-6 text-center">
        {status === 'pending' && (
          <p className="text-sm text-gray-600">
            Ваш заказ принят и ожидает обработки
          </p>
        )}
        {status === 'processing' && (
          <p className="text-sm text-gray-600">
            Заказ обрабатывается, скоро будет отправлен
          </p>
        )}
        {status === 'shipped' && (
          <p className="text-sm text-gray-600">
            Заказ отправлен и находится в пути
          </p>
        )}
        {status === 'delivered' && (
          <p className="text-sm text-green-600 font-semibold">
            ✓ Заказ успешно доставлен!
          </p>
        )}
        {status === 'cancelled' && (
          <p className="text-sm text-red-600 font-semibold">
            Заказ был отменен
          </p>
        )}
      </div>
    </div>
  )
}

