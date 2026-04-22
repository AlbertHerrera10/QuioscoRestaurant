"use client"

import { useState } from "react"
import { searchOrders } from "@/actions/order-actions"
import Link from "next/link"

type Product = {
  id: number
  name: string
  price: number
  image: string
  categoryId: number
}

type OrderProducts = {
  id: number
  orderId: number
  productId: number
  quantity: number
  product: Product
}

type Order = {
  id: number
  name: string
  total: number
  date: Date
  status: boolean
  orderReadyAt: Date | null
}

type OrderWithProducts = Order & {
  orderProducts: OrderProducts[]
}

/**
 * Order search component with type selector and results display
 * Requirements: 3.1, 3.8
 */
export default function OrderSearch() {
  const [searchTerm, setSearchTerm] = useState('')
  const [searchType, setSearchType] = useState<'name' | 'id'>('name')
  const [results, setResults] = useState<OrderWithProducts[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!searchTerm.trim()) {
      return
    }

    setIsLoading(true)
    setHasSearched(true)
    
    try {
      const orders = await searchOrders(searchTerm, searchType)
      setResults(orders)
    } catch (error) {
      console.error('Error searching orders:', error)
      setResults([])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      {/* Search Form */}
      <form onSubmit={handleSearch} className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de búsqueda
          </label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                value="name"
                checked={searchType === 'name'}
                onChange={(e) => setSearchType(e.target.value as 'name' | 'id')}
                className="mr-2"
              />
              Por nombre
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="id"
                checked={searchType === 'id'}
                onChange={(e) => setSearchType(e.target.value as 'name' | 'id')}
                className="mr-2"
              />
              Por número de orden
            </label>
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="searchTerm" className="block text-sm font-medium text-gray-700 mb-2">
            {searchType === 'name' ? 'Nombre del cliente' : 'Número de orden'}
          </label>
          <input
            type="text"
            id="searchTerm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={searchType === 'name' ? 'Ingresa tu nombre' : 'Ingresa el número de orden'}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Buscando...' : 'Buscar'}
        </button>
      </form>

      {/* Search Results */}
      {hasSearched && (
        <div>
          {isLoading ? (
            <div className="text-center py-8">
              <p className="text-gray-600">Buscando pedidos...</p>
            </div>
          ) : results.length === 0 ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
              <p className="text-yellow-800">
                No se encontraron pedidos con los criterios de búsqueda.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">
                Resultados ({results.length} {results.length === 1 ? 'pedido' : 'pedidos'})
              </h2>
              {results.map((order) => (
                <Link
                  key={order.id}
                  href={`/orders/${order.id}`}
                  className="block bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">Orden #{order.id}</h3>
                      <p className="text-gray-600">Cliente: {order.name}</p>
                      <p className="text-sm text-gray-500">
                        Fecha: {new Date(order.date).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-blue-600">
                        ${order.total.toFixed(2)}
                      </p>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                          order.status
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {order.status ? 'Completado' : 'Pendiente'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="border-t pt-4">
                    <p className="text-sm text-gray-600 mb-2">
                      {order.orderProducts.length} {order.orderProducts.length === 1 ? 'producto' : 'productos'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {order.orderProducts.slice(0, 3).map((item: OrderProducts) => (
                        <span
                          key={item.id}
                          className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                        >
                          {item.product.name} x{item.quantity}
                        </span>
                      ))}
                      {order.orderProducts.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{order.orderProducts.length - 3} más
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
