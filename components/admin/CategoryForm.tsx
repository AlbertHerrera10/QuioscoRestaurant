'use client'

import { Category } from "@/src/generated/prisma/client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createCategory, updateCategory } from "@/actions/category-actions"
import { toast } from "react-toastify"

type CategoryFormProps = {
  category?: Category
}

export default function CategoryForm({ category }: CategoryFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrors({})

    const formData = new FormData(e.currentTarget)

    try {
      const result = category
        ? await updateCategory(category.id, formData)
        : await createCategory(formData)

      if (result.success) {
        toast.success(category ? 'Categoría actualizada correctamente' : 'Categoría creada correctamente')
        router.push('/admin/categories')
        router.refresh()
      } else {
        if (result.errors) {
          setErrors(result.errors)
        } else {
          toast.error(result.error || 'Error al guardar la categoría')
        }
      }
    } catch (err) {
      console.error('Error submitting form:', err)
      toast.error('Error al guardar la categoría')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6 max-w-2xl">
      <div className="space-y-4">
        {/* Name Field */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
            Nombre de la Categoría *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            defaultValue={category?.name}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Ej: Pizzas"
            disabled={isSubmitting}
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name}</p>
          )}
        </div>

        {/* Slug Field */}
        <div>
          <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-1">
            Slug (URL) *
          </label>
          <input
            type="text"
            id="slug"
            name="slug"
            defaultValue={category?.slug}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 ${
              errors.slug ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Ej: pizza (solo minúsculas, números y guiones)"
            disabled={isSubmitting}
          />
          {errors.slug && (
            <p className="mt-1 text-sm text-red-600">{errors.slug}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            El slug se usa en la URL. Solo letras minúsculas, números y guiones.
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-md font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Guardando...' : category ? 'Actualizar Categoría' : 'Crear Categoría'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/categories')}
          disabled={isSubmitting}
          className="px-6 py-2 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
