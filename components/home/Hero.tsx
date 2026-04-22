import Link from 'next/link'

interface HeroProps {
  restaurantName: string
  description: string
}

export default function Hero({ restaurantName, description }: HeroProps) {
  return (
    <section className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-16 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          {restaurantName}
        </h1>
        <p className="text-xl md:text-2xl mb-8 text-white/90">
          {description}
        </p>
        <Link
          href="/order"
          className="inline-block bg-white text-orange-600 font-bold py-3 px-8 rounded-lg hover:bg-gray-100 transition-colors"
        >
          Ver Menú
        </Link>
      </div>
    </section>
  )
}
