import CategoryForm from '@/components/admin/CategoryForm'
import Heading from '@/components/ui/Heading'
import { prisma } from '@/src/lib/prisma'
import { notFound } from 'next/navigation'
import ProtectedRoute from '@/components/admin/ProtectedRoute'
import AdminSidebar from '@/components/admin/AdminSidebar'

async function getCategory(id: number) {
  const category = await prisma.category.findUnique({
    where: { id }
  })
  return category
}

export default async function EditCategoryPage({
  params
}: {
  params: { id: string }
}) {
  const categoryId = parseInt(params.id)
  
  if (isNaN(categoryId)) {
    notFound()
  }

  const category = await getCategory(categoryId)

  if (!category) {
    notFound()
  }

  return (
    <ProtectedRoute>
      <div className="md:flex">
        <aside className="md:w-72 md:h-screen bg-white">
          <AdminSidebar />
        </aside>

        <main className="md:flex-1 md:h-screen md:overflow-y-scroll bg-gray-100 p-5">
          <Heading>Editar Categoría</Heading>
          <div className="mt-6">
            <CategoryForm category={category} />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
