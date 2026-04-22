-- SQL Script to Fix Duplicate Categories
-- Run this in your PostgreSQL database

-- Step 1: See what duplicates exist
SELECT slug, COUNT(*) as count, array_agg(id ORDER BY id) as ids
FROM "Category"
GROUP BY slug
HAVING COUNT(*) > 1;

-- Step 2: Update products to reference the first (lowest ID) category for each slug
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

-- Step 3: Delete duplicate categories (keep only the first one)
WITH first_categories AS (
  SELECT DISTINCT ON (slug) id
  FROM "Category"
  ORDER BY slug, id ASC
)
DELETE FROM "Category"
WHERE id NOT IN (SELECT id FROM first_categories);

-- Step 4: Verify no duplicates remain
SELECT slug, COUNT(*) as count
FROM "Category"
GROUP BY slug
HAVING COUNT(*) > 1;

-- If the above returns no rows, you're good!
-- Now you can add the unique constraint with Prisma migrate
