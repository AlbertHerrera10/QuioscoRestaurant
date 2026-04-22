import Heading from '../../../components/ui/Heading'
import { prisma } from '@/src/lib/prisma'
import ProductList from '@/components/admin/ProductList'
import CategoryFilter from '@/components/admin/CategoryFilter'
import ProtectedRoute from '@/components/admin/ProtectedRoute'
import AdminSidebar from '@/components/admin/AdminSidebar'
import Link from 'next/link'

async function getProducts(categoryId?: string) {
  const where = categoryId ? { categoryId: parseInt(categoryId) } : {}
  
  const products = await prisma.product.findMany({
    where,
    include: {
      category: true
    },
    orderBy: {
      id: 'desc'
    }
  })
  
  return products
}

async function getCategories() {
  const categories = await prisma.category.findMany({
    orderBy: {
      name: 'asc'
    }
  })
  
  return categories
}

export default async function ProductsPage({
  searchParams
}: {
  searchParams: { category?: string }
}) {
  const products = await getProducts(searchParams.category)
  const categories = await getCategories()

  return (
    <ProtectedRoute>
      <div className="md:flex">
        <aside className="md:w-72 md:h-screen bg-white">
          <AdminSidebar />
        </aside>

        <main className="md:flex-1 md:h-screen md:overflow-y-scroll bg-gray-100 p-5">
          <div className="flex justify-between items-center mb-6">
            <Heading>Administrar Productos</Heading>
            <Link
              href="/admin/products/new"
              className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-md font-semibold transition-colors"
            >
              Crear Producto
            </Link>
          </div>
          
          <CategoryFilter categories={categories} />
          <ProductList products={products} categories={categories} />
        </main>
      </div>
    </ProtectedRoute>
  )
}
