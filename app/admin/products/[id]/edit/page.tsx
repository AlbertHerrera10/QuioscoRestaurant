import ProductForm from '@/components/admin/ProductForm'
import Heading from '@/components/ui/Heading'
import { prisma } from '@/src/lib/prisma'
import { notFound } from 'next/navigation'
import ProtectedRoute from '@/components/admin/ProtectedRoute'
import AdminSidebar from '@/components/admin/AdminSidebar'

async function getProduct(id: number) {
  const product = await prisma.product.findUnique({
    where: { id }
  })
  return product
}

async function getCategories() {
  const categories = await prisma.category.findMany({
    orderBy: {
      name: 'asc'
    }
  })
  return categories
}

export default async function EditProductPage({
  params
}: {
  params: { id: string }
}) {
  const productId = parseInt(params.id)
  
  if (isNaN(productId)) {
    notFound()
  }

  const [product, categories] = await Promise.all([
    getProduct(productId),
    getCategories()
  ])

  if (!product) {
    notFound()
  }

  return (
    <ProtectedRoute>
      <div className="md:flex">
        <aside className="md:w-72 md:h-screen bg-white">
          <AdminSidebar />
        </aside>

        <main className="md:flex-1 md:h-screen md:overflow-y-scroll bg-gray-100 p-5">
          <Heading>Editar Producto</Heading>
          <div className="mt-6">
            <ProductForm product={product} categories={categories} />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
