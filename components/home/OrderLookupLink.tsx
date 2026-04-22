import Link from 'next/link'

export default function OrderLookupLink() {
  return (
    <section className="py-12 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            ¿Ya realizaste un pedido?
          </h2>
          <p className="text-gray-600 mb-6">
            Consulta el estado de tu orden ingresando tu nombre o número de pedido
          </p>
          <Link
            href="/orders/lookup"
            className="inline-block bg-orange-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-orange-700 transition-colors"
          >
            Buscar Mi Orden
          </Link>
        </div>
      </div>
    </section>
  )
}
