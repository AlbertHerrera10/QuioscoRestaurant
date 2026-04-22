import { Product, Category } from "@/src/generated/prisma/client"
import Image from "next/image"
import Link from "next/link"
import { formatCurrency } from "@/src/utils"
import DeleteProductButton from "./DeleteProductButton"

type ProductListProps = {
  products: Product[]
  categories: Category[]
}

export default function ProductList({ products }: ProductListProps) {
  return (
    <div className="space-y-4">
      {products.length === 0 ? (
        <p className="text-center text-gray-500">No hay productos disponibles</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => {
            // Handle both old format (just filename) and new format (full path)
            const imageSrc = product.image.startsWith('/') 
              ? product.image 
              : `/products/${product.image}.jpg`
            
            return (
            <div key={product.id} className="border bg-white rounded-lg overflow-hidden shadow-sm">
              <div className="relative h-48">
                <Image
                  src={imageSrc}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold">{product.name}</h3>
                <p className="text-2xl font-black text-amber-500 mt-2">
                  {formatCurrency(product.price)}
                </p>
                <div className="flex gap-2 mt-4">
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-2 rounded-md transition-colors"
                  >
                    Editar
                  </Link>
                  <DeleteProductButton productId={product.id} />
                </div>
              </div>
            </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
