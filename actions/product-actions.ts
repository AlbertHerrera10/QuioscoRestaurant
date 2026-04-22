'use server'

import { prisma } from "@/src/lib/prisma"
import { ProductSchema } from "@/src/schemaz"
import { revalidatePath } from "next/cache"
import { writeFile, unlink } from "fs/promises"
import { join } from "path"

type ActionResult = {
  success: boolean
  error?: string
  errors?: Record<string, string>
  data?: unknown
}

export async function createProduct(formData: FormData): Promise<ActionResult> {
  try {
    // Extract and validate data
    const data = {
      name: formData.get('name'),
      price: formData.get('price'),
      categoryId: formData.get('categoryId'),
      image: formData.get('image')
    }

    const validation = ProductSchema.safeParse(data)

    if (!validation.success) {
      const errors: Record<string, string> = {}
      validation.error.issues.forEach((issue) => {
        const key = String(issue.path[0])
        errors[key] = issue.message
      })
      return { success: false, errors }
    }

    // Handle image upload
    const imageFile = formData.get('image') as File
    if (!imageFile || imageFile.size === 0) {
      return { success: false, error: 'La imagen es obligatoria' }
    }

    // Validate image type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(imageFile.type)) {
      return { success: false, error: 'Por favor sube una imagen JPEG, PNG o WebP' }
    }

    // Validate image size (5MB)
    if (imageFile.size > 5 * 1024 * 1024) {
      return { success: false, error: 'La imagen debe ser menor a 5MB' }
    }

    // Generate unique filename
    const timestamp = Date.now()
    const extension = imageFile.name.split('.').pop()
    const filename = `product-${timestamp}.${extension}`

    // Save image to public/products directory
    const bytes = await imageFile.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const path = join(process.cwd(), 'public', 'products', filename)
    await writeFile(path, buffer)

    // Create product in database
    const product = await prisma.product.create({
      data: {
        name: validation.data.name,
        price: parseFloat(validation.data.price),
        categoryId: parseInt(validation.data.categoryId),
        image: `/products/${filename}`
      }
    })

    revalidatePath('/admin/products')
    return { success: true, data: product }
  } catch (error) {
    console.error('Error creating product:', error)
    return { success: false, error: 'Error al crear el producto' }
  }
}

export async function updateProduct(
  productId: number,
  formData: FormData
): Promise<ActionResult> {
  try {
    // Extract and validate data
    const data = {
      name: formData.get('name'),
      price: formData.get('price'),
      categoryId: formData.get('categoryId'),
      image: formData.get('image')
    }

    const validation = ProductSchema.safeParse(data)

    if (!validation.success) {
      const errors: Record<string, string> = {}
      validation.error.issues.forEach((issue) => {
        const key = String(issue.path[0])
        errors[key] = issue.message
      })
      return { success: false, errors }
    }

    // Get existing product
    const existingProduct = await prisma.product.findUnique({
      where: { id: productId }
    })

    if (!existingProduct) {
      return { success: false, error: 'Producto no encontrado' }
    }

    let imagePath = existingProduct.image

    // Handle image upload if new image provided
    const imageFile = formData.get('image') as File
    if (imageFile && imageFile.size > 0) {
      // Validate image type
      const validTypes = ['image/jpeg', 'image/png', 'image/webp']
      if (!validTypes.includes(imageFile.type)) {
        return { success: false, error: 'Por favor sube una imagen JPEG, PNG o WebP' }
      }

      // Validate image size (5MB)
      if (imageFile.size > 5 * 1024 * 1024) {
        return { success: false, error: 'La imagen debe ser menor a 5MB' }
      }

      // Generate unique filename
      const timestamp = Date.now()
      const extension = imageFile.name.split('.').pop()
      const filename = `product-${timestamp}.${extension}`

      // Save new image
      const bytes = await imageFile.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const path = join(process.cwd(), 'public', 'products', filename)
      await writeFile(path, buffer)

      // Delete old image if it exists
      if (existingProduct.image) {
        try {
          const oldPath = join(process.cwd(), 'public', existingProduct.image)
          await unlink(oldPath)
        } catch (error) {
          // Ignore error if old image doesn't exist
          console.log('Could not delete old image:', error)
        }
      }

      imagePath = `/products/${filename}`
    }

    // Update product in database
    const product = await prisma.product.update({
      where: { id: productId },
      data: {
        name: validation.data.name,
        price: parseFloat(validation.data.price),
        categoryId: parseInt(validation.data.categoryId),
        image: imagePath
      }
    })

    revalidatePath('/admin/products')
    revalidatePath(`/admin/products/${productId}/edit`)
    return { success: true, data: product }
  } catch (error) {
    console.error('Error updating product:', error)
    return { success: false, error: 'Error al actualizar el producto' }
  }
}

export async function deleteProduct(productId: number): Promise<ActionResult> {
  try {
    // Check if product exists in any orders
    const orderCount = await prisma.orderProducts.count({
      where: { productId }
    })

    if (orderCount > 0) {
      return {
        success: false,
        error: 'No se puede eliminar el producto porque existe en órdenes'
      }
    }

    // Get product to delete image
    const product = await prisma.product.findUnique({
      where: { id: productId }
    })

    if (!product) {
      return { success: false, error: 'Producto no encontrado' }
    }

    // Delete product from database
    await prisma.product.delete({
      where: { id: productId }
    })

    // Delete image file
    if (product.image) {
      try {
        const imagePath = join(process.cwd(), 'public', product.image)
        await unlink(imagePath)
      } catch (error) {
        // Ignore error if image doesn't exist
        console.log('Could not delete image:', error)
      }
    }

    revalidatePath('/admin/products')
    return { success: true }
  } catch (error) {
    console.error('Error deleting product:', error)
    return { success: false, error: 'Error al eliminar el producto' }
  }
}
