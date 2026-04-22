import { prisma } from '@/src/lib/prisma'
import Hero from '@/components/home/Hero'
import CategoryNav from '@/components/home/CategoryNav'
import FeaturedProducts from '@/components/home/FeaturedProducts'
import OrderLookupLink from '@/components/home/OrderLookupLink'

async function getCategories() {
  return await prisma.category.findMany({
    orderBy: { name: 'asc' }
  })
}

async function getFeaturedProducts() {
  return await prisma.product.findMany({
    take: 6,
    include: {
      category: {
        select: { slug: true }
      }
    },
    orderBy: { id: 'desc' }
  })
}

export default async function Home() {
  const [categories, featuredProducts] = await Promise.all([
    getCategories(),
    getFeaturedProducts()
  ])

  return (
    <main className="min-h-screen">
      <Hero
        restaurantName="Restaurante Delicioso"
        description="Disfruta de los mejores platillos preparados con ingredientes frescos y de calidad"
      />
      <CategoryNav categories={categories} />
      <FeaturedProducts products={featuredProducts} />
      <OrderLookupLink />
    </main>
  )
}
