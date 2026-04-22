"use server";
 
import { prisma } from "@/src/lib/prisma";
import { OrderIdSchema } from "@/src/schemaz";
import { revalidatePath } from "next/cache";
 
export async function completeOrder(orderId: unknown) {
  const parsed = OrderIdSchema.safeParse({ orderId });
 
  if (!parsed.success) {
    console.error(parsed.error.issues);
    throw new Error("Order ID inválido");
  }
 
  const { orderId: validOrderId } = parsed.data;
 
  try {
    await prisma.order.update({
      where: { id: validOrderId },
      data: {
        status: true,
        orderReadyAt: new Date(),
      },
    });

    revalidatePath('/admin/orders')
  } catch (e) {
    console.error(e);
    throw new Error("No se pudo completar la orden");
  }
}