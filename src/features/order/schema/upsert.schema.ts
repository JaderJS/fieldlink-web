import { Transaction } from "@tiptap/pm/state";
import { id } from "date-fns/locale";
import { z } from "zod";

const ProductSchema = z.object({
    id: z.number(),
    name: z.string().min(1, "Nome é obrigatório"),
    price: z.number().min(0, "Preço deve ser maior que 0"),
    cost: z.number().min(0, "Custo deve ser maior que 0"),
    stock: z.number(),
})

const saleSchema = z.object({
    id: z.number().optional(),
    total: z.coerce.number(),
    content: z.string().default("<p>Descreva a venda aqui</p>"),
    createdAt: z.coerce.date().optional(),
    productsOnSale: z.array(z.object({
        saleId: z.coerce.number().optional(),
        productId: z.coerce.number().optional(),
        quantity: z.coerce.number().transform(arg => (arg < 0 || arg === 0) ? 1 : arg),
        price: z.coerce.number().min(0, "Price must be a positive number"),
        product: ProductSchema,
    })).min(1),
})

const otherValueSchema = z.object({
    id: z.number().optional(),
    name: z.string().min(1, "Nome é obrigatório"),
    price: z.coerce.number().min(0.001, "Valor deve ser maior que 0.001"),
})

export type SaleSchema = z.infer<typeof saleSchema>

export const upsertOrderSchema = z.object({
    id: z.number().optional(),
    title: z.string().min(1, "Title is required"),
    clientId: z.coerce.number(),
    discount: z.coerce.number(),
    total: z.coerce.number(),
    works: z.array(z.object({
        id: z.number().optional(),
        total: z.coerce.number(),
        content: z.string().default("<p>Descreva o trabalho aqui</p>"),
        sales: z.array(saleSchema).optional(),
        otherValues: z.array(otherValueSchema).optional(),
    })).optional(),
    transactions: z.array(z.object({
        id: z.coerce.number().optional(),
        price: z.coerce.number().min(0.001, "O valor deve ser maior que R$0.001"),
        bankId: z.coerce.number(),
        periodId: z.coerce.number(),
        fromAt: z.coerce.date()
    })).min(1),
    sales: z.array(saleSchema).optional(),
    otherValues: z.array(otherValueSchema).optional(),
})

export type UpsertOrderSchema = z.infer<typeof upsertOrderSchema>

export const DEFAULT_NEW_TRANSACTION_IN_ORDER: UpsertOrderSchema['transactions'][number] = {
    price: 0,
    bankId: 0,
    periodId: 0,
    fromAt: new Date()
}
