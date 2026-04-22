import OrderSearch from "@/components/order/OrderSearch"
import Link from "next/link"

export default function OrderLookupPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back Button */}
      <Link
        href="/"
        className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6"
      >
        <svg
          className="w-5 h-5 mr-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Volver al inicio
      </Link>

      <h1 className="text-3xl font-bold mb-6">Buscar Pedidos</h1>
      <p className="text-gray-600 mb-8">
        Busca tus pedidos por nombre o número de orden
      </p>
      <OrderSearch />
    </div>
  )
}
