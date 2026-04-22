'use client'

import { useState, useEffect, useRef } from 'react'
import { getPendingOrders } from '@/actions/order-actions'
import OrderCard from '@/components/order/OrderCard'
import { OrderWithProducts } from '@/src/types'

interface PendingOrdersDashboardProps {
  initialOrders: OrderWithProducts[]
}

export default function PendingOrdersDashboard({ initialOrders }: PendingOrdersDashboardProps) {
  const [orders, setOrders] = useState<OrderWithProducts[]>(initialOrders)
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date())
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [previousOrderCount, setPreviousOrderCount] = useState(initialOrders.length)
  const [showNotification, setShowNotification] = useState(false)
  const scrollPositionRef = useRef(0)

  // Function to refresh orders
  const refreshOrders = async () => {
    try {
      // Save scroll position before refresh
      scrollPositionRef.current = window.scrollY
      
      setIsRefreshing(true)
      setError(null)

      const newOrders = await getPendingOrders()
      
      // Check for new orders
      if (newOrders.length > previousOrderCount) {
        setShowNotification(true)
        // Hide notification after 5 seconds
        setTimeout(() => setShowNotification(false), 5000)
      }

      setPreviousOrderCount(newOrders.length)
      setOrders(newOrders)
      setLastRefresh(new Date())

      // Restore scroll position
      setTimeout(() => {
        window.scrollTo(0, scrollPositionRef.current)
      }, 0)
    } catch (err) {
      console.error('Failed to refresh orders:', err)
      setError('Failed to refresh orders. Retrying...')
    } finally {
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    // Set up polling interval (5 seconds for faster updates)
    const intervalId = setInterval(refreshOrders, 5000)

    // Listen for custom refresh event (triggered when order is completed)
    const handleRefreshEvent = () => {
      refreshOrders()
    }
    
    window.addEventListener('refreshOrders', handleRefreshEvent)

    // Clean up interval and event listener on component unmount
    return () => {
      clearInterval(intervalId)
      window.removeEventListener('refreshOrders', handleRefreshEvent)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [previousOrderCount])

  // Optimistic update: remove order from UI immediately
  const handleOrderComplete = (orderId: number) => {
    setOrders(prevOrders => prevOrders.filter(order => order.id !== orderId))
    setPreviousOrderCount(prev => prev - 1)
  }

  return (
    <div>
      {/* Notification for new orders */}
      {showNotification && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in">
          <p className="font-semibold">¡Nueva orden recibida!</p>
        </div>
      )}

      {/* Dashboard header with status indicators */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-2xl font-bold">Órdenes Pendientes</h2>
          <p className="text-gray-600">
            Total: <span className="font-semibold">{orders.length}</span> {orders.length === 1 ? 'orden' : 'órdenes'}
          </p>
        </div>

        <div className="text-right">
          <div className="flex items-center gap-2">
            {isRefreshing && (
              <div className="flex items-center gap-2 text-blue-600">
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-sm">Actualizando...</span>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Última actualización: {lastRefresh.toLocaleTimeString('es-ES')}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Actualización automática cada 5 segundos
          </p>
          {error && (
            <p className="text-sm text-red-600 mt-1">{error}</p>
          )}
        </div>
      </div>

      {/* Orders grid */}
      {orders.length ? (
        <div className='grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5 mt-5'>
          {orders.map(order => (
            <OrderCard
              key={order.id}
              order={order}
              onComplete={handleOrderComplete}
            />
          ))}
        </div>
      ) : (
        <p className='text-center text-gray-500 mt-8'>No hay órdenes pendientes</p>
      )}
    </div>
  )
}
