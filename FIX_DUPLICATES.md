# Fix Duplicate Categories - Quick Guide

## Problem
Categories are appearing duplicated in the sidebar because the seed script was run multiple times.

## Quick Fix (Choose ONE method)

### Method 1: Using SQL (Fastest - Recommended)

1. Make sure your database is running
2. Connect to your PostgreSQL database using your preferred tool:
   - pgAdmin
   - DBeaver  
   - psql command line
   - Or any PostgreSQL client

3. Run the SQL commands from `FIX_DUPLICATES_SQL.sql`:

```sql
-- Update products to reference the first category
WITH first_categories AS (
  SELECT DISTINCT ON (slug) id, slug
  FROM "Category"
  ORDER BY slug, id ASC
)
UPDATE "Product" p
SET "categoryId" = fc.id
FROM "Category" c
JOIN first_categories fc ON c.slug = fc.slug
WHERE p."categoryId" = c.id AND c.id != fc.id;

-- Delete duplicate categories
WITH first_categories AS (
  SELECT DISTINCT ON (slug) id
  FROM "Category"
  ORDER BY slug, id ASC
)
DELETE FROM "Category"
WHERE id NOT IN (SELECT id FROM first_categories);
```

4. Apply the migration to prevent future duplicates:
```bash
npx prisma migrate dev --name add_unique_category_slug
```

5. Restart your dev server and check - duplicates should be gone!

### Method 2: Using Prisma Studio (Visual)

1. Make sure your database is running
2. Open Prisma Studio:
   ```bash
   npx prisma studio
   ```
3. Navigate to the `Category` table
4. Manually delete duplicate categories (keep only one of each: cafe, hamburguesa, pizza, dona, pastel, galletas)
5. Apply the migration:
   ```bash
   npx prisma migrate dev --name add_unique_category_slug
   ```

### Method 3: Using the Script (If database is running)

1. Make sure your database is running
2. Run the cleanup script:
   ```bash
   npx tsx scripts/fix-duplicates.ts
   ```
3. Apply the migration:
   ```bash
   npx prisma migrate dev --name add_unique_category_slug
   ```

## Verify the Fix

1. Start your dev server: `npm run dev`
2. Navigate to any order page (e.g., `/order/cafe`)
3. Check the sidebar - each category should appear only once
4. The "Historial de Órdenes" link should be at the bottom

## What Changed

- **Prisma Schema**: Added `@unique` constraint to `Category.slug`
- **Seed Script**: Added `skipDuplicates: true` to prevent future duplicates
- **Order Sidebar**: Added "Historial de Órdenes" link with icon

## Troubleshooting

**If migration fails with "Unique constraint failed":**
- You still have duplicates in the database
- Run the SQL cleanup commands again
- Then retry the migration

**If you get ECONNREFUSED error:**
- Your database isn't running
- Check your DATABASE_URL in .env
- Start your PostgreSQL database
