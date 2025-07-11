import { z } from "zod";

export const upsertCartSchema = z.object({
    id: z.coerce.number().optional(),
    total: z.coerce.number(),
    supplierId: z.coerce.number().default(0),
    createdAt: z.coerce.date(),
    productsOnCart: z.array(z.object({
        cartId: z.coerce.number().optional(),
        productId: z.coerce.number().optional(),
        quantity: z.coerce.number(),
        price: z.coerce.number()
    })).min(1, { message: "Selecione ao menos um produto para continuar" })
})

export type UpsertCartSchema = z.infer<typeof upsertCartSchema>