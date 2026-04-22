'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { deleteCategory } from '@/actions/category-actions'
import { toast } from 'react-toastify'

type DeleteCategoryButtonProps = {
  categoryId: number
  hasProducts: boolean
}

export default function DeleteCategoryButton({ categoryId, hasProducts }: DeleteCategoryButtonProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (hasProducts) {
      toast.error('No se puede eliminar una categoría que tiene productos asociados')
      return
    }

    if (!confirm('¿Estás seguro de que deseas eliminar esta categoría?')) {
      return
    }

    setIsDeleting(true)

    try {
      const result = await deleteCategory(categoryId)

      if (result.success) {
        toast.success('Categoría eliminada correctamente')
        router.refresh()
      } else {
        toast.error(result.error || 'Error al eliminar la categoría')
      }
    } catch (error) {
      console.error('Error deleting category:', error)
      toast.error('Error al eliminar la categoría')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting || hasProducts}
      className={`flex-1 py-2 rounded-md transition-colors ${
        hasProducts
          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
          : 'bg-red-600 hover:bg-red-700 text-white'
      } disabled:opacity-50`}
      title={hasProducts ? 'No se puede eliminar porque tiene productos' : 'Eliminar categoría'}
    >
      {isDeleting ? 'Eliminando...' : 'Eliminar'}
    </button>
  )
}
