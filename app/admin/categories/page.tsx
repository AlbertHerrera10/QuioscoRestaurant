import Heading from '@/components/ui/Heading'
import { prisma } from '@/src/lib/prisma'
import CategoryList from '@/components/admin/CategoryList'
import Link from 'next/link'
import ProtectedRoute from '@/components/admin/ProtectedRoute'
import AdminSidebar from '@/components/admin/AdminSidebar'

async function getCategories() {
  const categories = await prisma.category.findMany({
    include: {
      _count: {
        select: { products: true }
      }
    },
    orderBy: {
      name: 'asc'
    }
  })
  
  return categories
}

export default async function CategoriesPage() {
  const categories = await getCategories()

  return (
    <ProtectedRoute>
      <div className="md:flex">
        <aside className="md:w-72 md:h-screen bg-white">
          <AdminSidebar />
        </aside>

        <main className="md:flex-1 md:h-screen md:overflow-y-scroll bg-gray-100 p-5">
          <div className="flex justify-between items-center mb-6">
            <Heading>Administrar Categorías</Heading>
            <Link
              href="/admin/categories/new"
              className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-md font-semibold transition-colors"
            >
              Crear Categoría
            </Link>
          </div>
          
          <CategoryList categories={categories} />
        </main>
      </div>
    </ProtectedRoute>
  )
}
