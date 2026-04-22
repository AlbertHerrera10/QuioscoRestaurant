import CategoryForm from '@/components/admin/CategoryForm'
import Heading from '@/components/ui/Heading'
import ProtectedRoute from '@/components/admin/ProtectedRoute'
import AdminSidebar from '@/components/admin/AdminSidebar'

export default async function CreateCategoryPage() {
  return (
    <ProtectedRoute>
      <div className="md:flex">
        <aside className="md:w-72 md:h-screen bg-white">
          <AdminSidebar />
        </aside>

        <main className="md:flex-1 md:h-screen md:overflow-y-scroll bg-gray-100 p-5">
          <Heading>Crear Nueva Categoría</Heading>
          <div className="mt-6">
            <CategoryForm />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
