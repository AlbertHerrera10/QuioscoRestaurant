import ProductForm from '@/components/admin/ProductForm'
import Heading from '@/components/ui/Heading'
import { prisma } from '@/src/lib/prisma'
import ProtectedRoute from '@/components/admin/ProtectedRoute'
import AdminSidebar from '@/components/admin/AdminSidebar'

async function getCategories() {
  const categories = await prisma.category.findMany({
    orderBy: {
      name: 'asc'
    }
  })
  return categories
}

export default async function CreateProductPage() {
  const categories = await getCategories()

  return (
    <ProtectedRoute>
      <div className="md:flex">
        <aside className="md:w-72 md:h-screen bg-white">
          <AdminSidebar />
        </aside>

        <main className="md:flex-1 md:h-screen md:overflow-y-scroll bg-gray-100 p-5">
          <Heading>Crear Nuevo Producto</Heading>
          <div className="mt-6">
            <ProductForm categories={categories} />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
