'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/src/lib/prisma'

interface ActionResult {
  success: boolean
  error?: string
  errors?: Record<string, string>
}

/**
 * Creates a new category
 */
export async function createCategory(formData: FormData): Promise<ActionResult> {
  try {
    const name = formData.get('name') as string
    const slug = formData.get('slug') as string

    // Validate input
    const errors: Record<string, string> = {}
    
    if (!name || name.trim().length < 2) {
      errors.name = 'El nombre debe tener al menos 2 caracteres'
    }
    
    if (!slug || slug.trim().length < 2) {
      errors.slug = 'El slug debe tener al menos 2 caracteres'
    }
    
    // Validate slug format (lowercase, no spaces, alphanumeric and hyphens only)
    if (slug && !/^[a-z0-9-]+$/.test(slug)) {
      errors.slug = 'El slug solo puede contener letras minúsculas, números y guiones'
    }

    if (Object.keys(errors).length > 0) {
      return { success: false, errors }
    }

    // Check if slug already exists
    const existingCategory = await prisma.category.findFirst({
      where: { slug: slug.trim() }
    })

    if (existingCategory) {
      return { 
        success: false, 
        errors: { slug: 'Ya existe una categoría con este slug' }
      }
    }

    // Create category
    await prisma.category.create({
      data: {
        name: name.trim(),
        slug: slug.trim()
      }
    })

    revalidatePath('/admin/categories')
    revalidatePath('/admin/products')
    revalidatePath('/order')

    return { success: true }
  } catch (error) {
    console.error('Error creating category:', error)
    return { success: false, error: 'Error al crear la categoría' }
  }
}

/**
 * Updates an existing category
 */
export async function updateCategory(categoryId: number, formData: FormData): Promise<ActionResult> {
  try {
    const name = formData.get('name') as string
    const slug = formData.get('slug') as string

    // Validate input
    const errors: Record<string, string> = {}
    
    if (!name || name.trim().length < 2) {
      errors.name = 'El nombre debe tener al menos 2 caracteres'
    }
    
    if (!slug || slug.trim().length < 2) {
      errors.slug = 'El slug debe tener al menos 2 caracteres'
    }
    
    if (slug && !/^[a-z0-9-]+$/.test(slug)) {
      errors.slug = 'El slug solo puede contener letras minúsculas, números y guiones'
    }

    if (Object.keys(errors).length > 0) {
      return { success: false, errors }
    }

    // Check if slug already exists (excluding current category)
    const existingCategory = await prisma.category.findFirst({
      where: { 
        slug: slug.trim(),
        id: { not: categoryId }
      }
    })

    if (existingCategory) {
      return { 
        success: false, 
        errors: { slug: 'Ya existe una categoría con este slug' }
      }
    }

    // Update category
    await prisma.category.update({
      where: { id: categoryId },
      data: {
        name: name.trim(),
        slug: slug.trim()
      }
    })

    revalidatePath('/admin/categories')
    revalidatePath('/admin/products')
    revalidatePath('/order')

    return { success: true }
  } catch (error) {
    console.error('Error updating category:', error)
    return { success: false, error: 'Error al actualizar la categoría' }
  }
}

/**
 * Deletes a category if it has no products
 */
export async function deleteCategory(categoryId: number): Promise<ActionResult> {
  try {
    // Check if category has products
    const productsCount = await prisma.product.count({
      where: { categoryId }
    })

    if (productsCount > 0) {
      return {
        success: false,
        error: `No se puede eliminar la categoría porque tiene ${productsCount} producto(s) asociado(s)`
      }
    }

    // Delete category
    await prisma.category.delete({
      where: { id: categoryId }
    })

    revalidatePath('/admin/categories')
    revalidatePath('/admin/products')
    revalidatePath('/order')

    return { success: true }
  } catch (error) {
    console.error('Error deleting category:', error)
    return { success: false, error: 'Error al eliminar la categoría' }
  }
}
