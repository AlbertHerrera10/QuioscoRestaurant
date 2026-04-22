'use client'

import { deleteProduct } from "@/actions/product-actions"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "react-toastify"

type DeleteProductButtonProps = {
  productId: number
}

export default function DeleteProductButton({ productId }: DeleteProductButtonProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) {
      return
    }

    setIsDeleting(true)
    try {
      const result = await deleteProduct(productId)
      
      if (result.success) {
        toast.success('Producto eliminado correctamente')
        router.refresh()
      } else {
        toast.error(result.error || 'Error al eliminar el producto')
      }
    } catch {
      toast.error('Error al eliminar el producto')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={isDeleting}
      className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isDeleting ? 'Eliminando...' : 'Eliminar'}
    </button>
  )
}
