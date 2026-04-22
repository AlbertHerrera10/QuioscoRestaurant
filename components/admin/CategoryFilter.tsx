'use client'

import { Category } from "@/src/generated/prisma/client"
import { useRouter, useSearchParams } from "next/navigation"

type CategoryFilterProps = {
  categories: Category[]
}

export default function CategoryFilter({ categories }: CategoryFilterProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedCategory = searchParams.get('category')

  const handleCategoryChange = (categoryId: string) => {
    if (categoryId === 'all') {
      router.push('/admin/products')
    } else {
      router.push(`/admin/products?category=${categoryId}`)
    }
  }

  return (
    <div className="mb-6">
      <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
        Filtrar por categoría
      </label>
      <select
        id="category"
        value={selectedCategory || 'all'}
        onChange={(e) => handleCategoryChange(e.target.value)}
        className="block w-full md:w-64 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
      >
        <option value="all">Todas las categorías</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
    </div>
  )
}
