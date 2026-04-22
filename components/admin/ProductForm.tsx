'use client'

import { Product, Category } from "@/src/generated/prisma/client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createProduct, updateProduct } from "@/actions/product-actions"
import { toast } from "react-toastify"
import Image from "next/image"

type ProductFormProps = {
  product?: Product
  categories: Category[]
}

export default function ProductForm({ product, categories }: ProductFormProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  // Handle both old format (just filename) and new format (full path)
  const getImageSrc = (image: string | undefined) => {
    if (!image) return null
    return image.startsWith('/') ? image : `/products/${image}.jpg`
  }
  
  const [imagePreview, setImagePreview] = useState<string | null>(
    getImageSrc(product?.image)
  )

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/webp']
      if (!validTypes.includes(file.type)) {
        setErrors({ ...errors, image: 'Por favor sube una imagen JPEG, PNG o WebP' })
        return
      }

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ ...errors, image: 'La imagen debe ser menor a 5MB' })
        return
      }

      // Clear image error and show preview
      const newErrors = { ...errors }
      delete newErrors.image
      setErrors(newErrors)

      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setErrors({})

    const formData = new FormData(e.currentTarget)

    try {
      const result = product
        ? await updateProduct(product.id, formData)
        : await createProduct(formData)

      if (result.success) {
        toast.success(product ? 'Producto actualizado correctamente' : 'Producto creado correctamente')
        router.push('/admin/products')
        router.refresh()
      } else {
        if (result.errors) {
          setErrors(result.errors)
        } else {
          toast.error(result.error || 'Error al guardar el producto')
        }
      }
    } catch (err) {
      console.error('Error submitting form:', err)
      toast.error('Error al guardar el producto')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-lg shadow-md">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
          Nombre del producto *
        </label>
        <input
          type="text"
          id="name"
          name="name"
          defaultValue={product?.name}
          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
          required
        />
        {errors.name && (
          <p className="mt-1 text-sm text-red-600">{errors.name}</p>
        )}
      </div>

      <div>
        <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
          Precio *
        </label>
        <input
          type="number"
          id="price"
          name="price"
          step="0.01"
          min="0"
          defaultValue={product?.price}
          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
          required
        />
        {errors.price && (
          <p className="mt-1 text-sm text-red-600">{errors.price}</p>
        )}
      </div>

      <div>
        <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-2">
          Categoría *
        </label>
        <select
          id="categoryId"
          name="categoryId"
          defaultValue={product?.categoryId}
          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-amber-500 focus:border-amber-500"
          required
        >
          <option value="">Selecciona una categoría</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        {errors.categoryId && (
          <p className="mt-1 text-sm text-red-600">{errors.categoryId}</p>
        )}
      </div>

      <div>
        <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-2">
          Imagen {!product && '*'}
        </label>
        <input
          type="file"
          id="image"
          name="image"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleImageChange}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
          required={!product}
        />
        {errors.image && (
          <p className="mt-1 text-sm text-red-600">{errors.image}</p>
        )}
        {imagePreview && (
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-2">Vista previa:</p>
            <div className="relative w-48 h-48">
              <Image
                src={imagePreview}
                alt="Preview"
                fill
                className="object-cover rounded-md"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 bg-amber-500 hover:bg-amber-600 text-white py-2 px-4 rounded-md font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Guardando...' : product ? 'Actualizar Producto' : 'Crear Producto'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-4 rounded-md font-semibold transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}
