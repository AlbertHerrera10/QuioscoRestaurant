# Category Management Feature

## Overview

I've added complete category management functionality to the admin panel. Admins can now create, edit, and delete categories.

## Features Added

### 1. Category List Page (`/admin/categories`)
- View all categories with product counts
- Edit and delete buttons for each category
- Link to create new categories
- Shows how many products are in each category

### 2. Create Category Page (`/admin/categories/new`)
- Form to create new categories
- Fields:
  - **Name**: Display name (e.g., "Pizzas", "Hamburguesas")
  - **Slug**: URL-friendly identifier (e.g., "pizza", "hamburguesa")
- Validation:
  - Name must be at least 2 characters
  - Slug must be lowercase, alphanumeric, and hyphens only
  - Slug must be unique

### 3. Edit Category Page (`/admin/categories/[id]/edit`)
- Pre-populated form with existing category data
- Same validation as create
- Updates category and refreshes all related pages

### 4. Delete Category
- Can only delete categories with no products
- Confirmation dialog before deletion
- Disabled button if category has products

## Files Created

### Actions
- `actions/category-actions.ts` - Server actions for CRUD operations

### Components
- `components/admin/CategoryForm.tsx` - Form for create/edit
- `components/admin/CategoryList.tsx` - List display
- `components/admin/DeleteCategoryButton.tsx` - Delete button with validation

### Pages
- `app/admin/categories/page.tsx` - List page
- `app/admin/categories/new/page.tsx` - Create page
- `app/admin/categories/[id]/edit/page.tsx` - Edit page

### Updates
- `components/admin/AdminSidebar.tsx` - Added "Categorías" link

## How to Use

1. **Access Category Management**:
   - Login to admin panel
   - Click "Categorías" in the sidebar

2. **Create a New Category**:
   - Click "Crear Categoría" button
   - Enter name (e.g., "Postres")
   - Enter slug (e.g., "postres")
   - Click "Crear Categoría"

3. **Edit a Category**:
   - Click "Editar" on any category
   - Update name or slug
   - Click "Actualizar Categoría"

4. **Delete a Category**:
   - Click "Eliminar" on a category with 0 products
   - Confirm deletion
   - Categories with products cannot be deleted

## Validation Rules

- **Name**: Minimum 2 characters
- **Slug**: 
  - Minimum 2 characters
  - Only lowercase letters, numbers, and hyphens
  - Must be unique across all categories
  - Used in URLs (e.g., `/order/pizza`)

## Important Notes

- Categories with products cannot be deleted (referential integrity)
- Slug changes will affect URLs, so be careful when editing
- All pages are protected by admin authentication
- Changes automatically refresh product lists and order pages

## Next Steps

After creating categories, you can:
1. Assign products to the new categories
2. Navigate to categories from the home page
3. Filter products by category in the admin panel
