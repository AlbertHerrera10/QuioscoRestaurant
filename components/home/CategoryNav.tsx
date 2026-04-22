import Link from 'next/link'
import Image from 'next/image'

interface Category {
  id: number
  name: string
  slug: string
}

interface CategoryNavProps {
  categories: Category[]
}

// Map category slugs to icon paths
const categoryIcons: Record<string, string> = {
  'cafe': '/icon_cafe.svg',
  'hamburguesas': '/icon_hamburguesa.svg',
  'pizzas': '/icon_pizza.svg',
  'donas': '/icon_dona.svg',
  'pasteles': '/icon_pastel.svg',
  'galletas': '/icon_galletas.svg'
}

export default function CategoryNav({ categories }: CategoryNavProps) {
  return (
    <section className="py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Explora Nuestras Categorías
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/order/${category.slug}`}
              className="flex flex-col items-center p-4 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow group"
            >
              <div className="w-20 h-20 mb-3 relative">
                <Image
                  src={categoryIcons[category.slug] || '/logo.svg'}
                  alt={category.name}
                  fill
                  className="object-contain group-hover:scale-110 transition-transform"
                />
              </div>
              <span className="text-sm font-semibold text-gray-700 text-center">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
