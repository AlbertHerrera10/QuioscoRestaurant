import { z } from "zod";

export const OrderSchema = z.object({
    name: z.string()
                .min(1,'Tu nombre es obligatorio'),
    total: z.number()
                .min(1,'Hay errores en la orden'),
    order: z.array(z.object({
        id: z.number(),
        name: z.string(),
        price: z.number(),
        quantity: z.number(),
        subtotal: z.number()
    }))
})

export const OrderIdSchema = z.object({
    orderId: z.number()        
                .refine(value=>value > 0, {message: 'Hay errores'})
})

export const LoginSchema = z.object({
    username: z.string()
                .min(3, 'Username must be at least 3 characters'),
    password: z.string()
                .min(8, 'Password must be at least 8 characters')
})

export const ProductSchema = z.object({
    name: z.string()
                .min(3, 'El nombre debe tener al menos 3 caracteres')
                .max(100, 'El nombre no puede exceder 100 caracteres'),
    price: z.string()
                .refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
                    message: 'El precio debe ser un número positivo'
                }),
    categoryId: z.string()
                .refine(val => !isNaN(parseInt(val)) && parseInt(val) > 0, {
                    message: 'Debes seleccionar una categoría'
                }),
    image: z.any()
                .optional()
})