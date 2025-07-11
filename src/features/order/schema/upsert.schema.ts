import { id } from "date-fns/locale";
import { z } from "zod";

const ProductSchema = z.object({
    id: z.number(),
    name: z.string().min(1, "Name is required"),
    price: z.number().min(0, "Price must be a positive number"),
    cost: z.number().min(0, "Cost must be a positive number"),
    stock: z.number().min(0, "Stock must be a positive number"),
})

const saleSchema = z.object({
    id: z.number().optional(),
    total: z.coerce.number(),
    createdAt: z.coerce.date().optional(),
    productsOnSale: z.array(z.object({
        saleId: z.coerce.number().optional(),
        productId: z.coerce.number().optional(),
        quantity: z.coerce.number().min(1, "Quantity must be at least 1"),
        price: z.coerce.number().min(0, "Price must be a positive number"),
        product: ProductSchema,
    })).min(1)
})

export type SaleSchema = z.infer<typeof saleSchema>

export const upsertOrderSchema = z.object({
    id: z.number().optional(),
    title: z.string().min(1, "Title is required"),
    clientId: z.coerce.number(),
    total: z.coerce.number(),
    works: z.array(z.object({
        id: z.number().optional(),
        total: z.coerce.number(),
        sales: z.array(saleSchema).optional(),
    })).optional(),
    sales: z.array(saleSchema).optional(),
})

export type UpsertOrderSchema = z.infer<typeof upsertOrderSchema>;
