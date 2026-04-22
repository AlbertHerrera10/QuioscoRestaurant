import Link from 'next/link'
import Image from 'next/image'

interface Product {
  id: number
  name: string
  price: number
  image: string
  category: {
    slug: string
  }
}

interface FeaturedProductsProps {
  products: Product[]
}

export default function FeaturedProducts({ products }: FeaturedProductsProps) {
  // Limit to 6 products
  const displayProducts = products.slice(0, 6)

  if (displayProducts.length === 0) {
    return null
  }

  return (
    <section className="py-12 px-4 bg-gray-50">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Productos Destacados
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProducts.map((product) => {
            // Handle both old format (just filename) and new format (full path)
            const imageSrc = product.image.startsWith('/') 
              ? product.image 
              : `/products/${product.image}.jpg`
            
            return (
            <Link
              key={product.id}
              href={`/order/${product.category.slug}`}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow group"
            >
              <div className="relative h-48 w-full">
                <Image
                  src={imageSrc}
                  alt={product.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {product.name}
                </h3>
                <p className="text-xl font-bold text-orange-600">
                  ${product.price.toFixed(2)}
                </p>
              </div>
            </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
