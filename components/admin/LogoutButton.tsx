'use client'

import { logout } from '@/actions/auth-actions'

export default function LogoutButton() {
  const handleLogout = async () => {
    await logout()
  }

  return (
    <button
      onClick={handleLogout}
      className="w-full font-bold text-lg border-t border-gray-200 p-3 text-red-600 hover:bg-red-50"
    >
      Cerrar Sesión
    </button>
  )
}
