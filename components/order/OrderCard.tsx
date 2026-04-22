'use client'

import { completeOrder } from "@/actions/complete-order-action"
import { OrderWithProducts } from "@/src/types"
import { formatCurrency } from "@/src/utils"
import { useRouter } from "next/navigation"
import { useState } from "react"

type OrderCardProps = {
    order: OrderWithProducts
    onComplete?: (orderId: number) => void
}

export default function OrderCard({ order, onComplete }: OrderCardProps) {
    const router = useRouter()
    const [isCompleting, setIsCompleting] = useState(false)

    const handleComplete = async () => {
        setIsCompleting(true)
        
        // Optimistic update: remove from UI immediately
        if (onComplete) {
            onComplete(order.id)
        }

        try {
            await completeOrder(order.id)
            
            // Trigger refresh event for dashboard
            window.dispatchEvent(new Event('refreshOrders'))
            
            router.refresh()
        } catch (error) {
            console.error('Error completing order:', error)
            // If error, refresh to restore correct state
            router.refresh()
        } finally {
            setIsCompleting(false)
        }
    }

    return (
        <section
            aria-labelledby="summary-heading"
            className="mt-16 rounded-lg bg-gray-50 px-4 py-6 sm:p-6  lg:mt-0 lg:p-8 space-y-4"
        >
            <p className='text-2xl font-medium text-gray-900'>Cliente: {order.name}</p>
            <p className='text-lg font-medium text-gray-900'>Productos Ordenados: </p>
            <dl className="mt-6 space-y-4">
                {order.orderProducts.map(product =>(
                    <div 
                        key={product.productId}
                        className="flex items-center gap-2 border-t border-gray-200 pt-4"
                    >
                        <dt className="flex items-center text-sm text-gray-600">
                            <span className="font-black">({product.quantity}) {''}</span>
                        </dt>
                        <dd className="text-sm font-medium text-gray-900">{product.product.name}</dd>
                    </div>
                ))}
                <div className="flex items-center justify-between border-t border-gray-200 pt-4">
                    <dt className="text-base font-medium text-gray-900">Total a Pagar: {formatCurrency(order.total)}</dt>
                    <dd className="text-base font-medium text-gray-900">{}</dd>
                </div>
            </dl>

            <form action={handleComplete}>
                <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-800 transition-colors text-white w-full
                    mt-5 p-3 uppercase font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isCompleting}
                >
                    {isCompleting ? "Completando..." : "Marcar Orden Completada"}
                </button>
            </form>
        </section>
    )
}
