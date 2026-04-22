import { redirect } from 'next/navigation'
import { validateSession } from '@/src/lib/session'

interface ProtectedRouteProps {
  children: React.ReactNode
}

/**
 * Server component wrapper that protects admin routes
 * Validates: Requirements 2.4, 2.5, 2.6
 */
export default async function ProtectedRoute({ children }: ProtectedRouteProps) {
  const session = await validateSession()

  if (!session) {
    redirect('/admin/login')
  }

  return <>{children}</>
}
