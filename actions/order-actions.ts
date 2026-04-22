"use server"

import { prisma } from "@/src/lib/prisma"

/**
 * Search orders by customer name or order ID
 * Implements partial name matching (case-insensitive) and exact ID matching
 * Requirements: 3.2, 3.3, 3.9
 */
export async function searchOrders(searchTerm: string, searchType: 'name' | 'id') {
  try {
    if (!searchTerm || searchTerm.trim() === '') {
      return []
    }

    let orders

    if (searchType === 'id') {
      // Exact ID matching
      const orderId = parseInt(searchTerm)
      if (isNaN(orderId)) {
        return []
      }

      orders = await prisma.order.findMany({
        where: {
          id: orderId
        },
        include: {
          orderProducts: {
            include: {
              product: true
            }
          }
        },
        orderBy: {
          date: 'desc'
        }
      })
    } else {
      // Partial name matching (case-insensitive)
      orders = await prisma.order.findMany({
        where: {
          name: {
            contains: searchTerm,
            mode: 'insensitive'
          }
        },
        include: {
          orderProducts: {
            include: {
              product: true
            }
          }
        },
        orderBy: {
          date: 'desc'
        }
      })
    }

    return orders
  } catch (error) {
    console.error('Error searching orders:', error)
    return []
  }
}

/**
 * Get a single order by ID with all details
 * Requirements: 3.4, 3.5, 3.6
 */
export async function getOrderById(orderId: number) {
  try {
    const order = await prisma.order.findUnique({
      where: {
        id: orderId
      },
      include: {
        orderProducts: {
          include: {
            product: true
          }
        }
      }
    })

    return order
  } catch (error) {
    console.error('Error fetching order:', error)
    return null
  }
}

/**
 * Get all pending orders for the admin dashboard
 * Requirements: 4.1, 4.2, 4.3
 */
export async function getPendingOrders() {
  try {
    const orders = await prisma.order.findMany({
      where: {
        status: false
      },
      include: {
        orderProducts: {
          include: {
            product: true
          }
        }
      },
      orderBy: {
        date: 'desc'
      }
    })

    return orders
  } catch (error) {
    console.error('Error fetching pending orders:', error)
    throw new Error('Failed to fetch pending orders')
  }
}
