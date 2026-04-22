import { prisma } from '../src/lib/prisma';

async function fixDuplicates() {
  try {
    console.log('🔍 Checking for duplicate categories...\n');
    
    // Get all categories grouped by slug
    const categories = await prisma.category.findMany({
      orderBy: { id: 'asc' }
    });
    
    // Group by slug
    const slugMap: Record<string, typeof categories> = {};
    categories.forEach(cat => {
      if (!slugMap[cat.slug]) {
        slugMap[cat.slug] = [];
      }
      slugMap[cat.slug].push(cat);
    });
    
    // Process duplicates
    let fixed = 0;
    for (const [slug, cats] of Object.entries(slugMap)) {
      if (cats.length > 1) {
        console.log(`⚠️  Found ${cats.length} categories with slug "${slug}"`);
        const keepId = cats[0].id;
        const deleteIds = cats.slice(1).map(c => c.id);
        
        console.log(`   ✓ Keeping category ID ${keepId}`);
        console.log(`   ✗ Removing IDs: ${deleteIds.join(', ')}`);
        
        // Update products to point to the kept category
        await prisma.product.updateMany({
          where: { categoryId: { in: deleteIds } },
          data: { categoryId: keepId }
        });
        
        // Delete duplicates
        await prisma.category.deleteMany({
          where: { id: { in: deleteIds } }
        });
        
        console.log(`   ✓ Fixed!\n`);
        fixed++;
      }
    }
    
    if (fixed === 0) {
      console.log('✓ No duplicates found!');
    } else {
      console.log(`\n✅ Fixed ${fixed} duplicate category groups!`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

fixDuplicates();
