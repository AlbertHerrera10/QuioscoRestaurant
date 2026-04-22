import { Category } from "@/src/generated/prisma/client"
import Link from "next/link"
import DeleteCategoryButton from "./DeleteCategoryButton"

type CategoryListProps = {
  categories: Array<Category & { _count: { products: number } }>
}

export default function CategoryList({ categories }: CategoryListProps) {
  return (
    <div className="space-y-4">
      {categories.length === 0 ? (
        <p className="text-center text-gray-500">No hay categorías disponibles</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((category) => (
            <div key={category.id} className="border bg-white rounded-lg p-4 shadow-sm">
              <div className="mb-3">
                <h3 className="text-lg font-bold">{category.name}</h3>
                <p className="text-sm text-gray-600">Slug: {category.slug}</p>
                <p className="text-sm text-gray-500 mt-1">
                  {category._count.products} producto(s)
                </p>
              </div>
              <div className="flex gap-2">
                <Link
                  href={`/admin/categories/${category.id}/edit`}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-center py-2 rounded-md transition-colors"
                >
                  Editar
                </Link>
                <DeleteCategoryButton 
                  categoryId={category.id} 
                  hasProducts={category._count.products > 0}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
