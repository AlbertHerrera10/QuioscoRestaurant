import { prisma } from '@/src/lib/prisma';
import Heading from '../../../components/ui/Heading';
import PendingOrdersDashboard from '@/components/admin/PendingOrdersDashboard';
import ProtectedRoute from '@/components/admin/ProtectedRoute';
import AdminSidebar from '@/components/admin/AdminSidebar';


async function getPendingOrders(){
  const orders = await prisma.order.findMany({
    where: {
      status: false
    },
    include: {
      orderProducts: {
        include:{
          product: true
        }
      }
    },
    orderBy: {
      date: 'desc'
    }
  })
  return orders
}

export default async function OrdersPage() {
  const orders = await getPendingOrders()

  return (
    <ProtectedRoute>
      <div className="md:flex">
        <aside className="md:w-72 md:h-screen bg-white">
          <AdminSidebar />
        </aside>

        <main className="md:flex-1 md:h-screen md:overflow-y-scroll bg-gray-100 p-5">
          <Heading>Administrar Ordenes</Heading>
          <PendingOrdersDashboard initialOrders={orders} />
        </main>
      </div>
    </ProtectedRoute>
  )
}
