import { z } from "zod";

export const upsertCartSchema = z.object({
    transactions: z.array(z.object({
        id: z.coerce.number().optional(),
        amount: z.coerce.number().min(0.0001, { message: "A parcela deve ter um valor definido" }),
        fromAt: z.coerce.date(),
        periodId: z.coerce.number(),
        bankId: z.coerce.number(),
    })).min(1, { message: "A compra deve ter no mínimo uma parcela" }),
    id: z.coerce.number().optional(),
    total: z.coerce.number(),
    supplierId: z.coerce.number().default(0),
    createdAt: z.coerce.date(),
    otherValues: z.array(z.object({
        id: z.coerce.number().optional(),
        name: z.string(),
        price: z.coerce.number()
    })),
    productsOnCart: z.array(z.object({
        cartId: z.coerce.number().optional(),
        productId: z.coerce.number().optional(),
        quantity: z.coerce.number(),
        price: z.coerce.number(),
        product: z.object({
            id: z.coerce.number(),
            name: z.string(),
            cost: z.coerce.number(),
            price: z.coerce.number(),
            stock: z.coerce.number(),
            pictureUrl: z.string()
        }).nullish(),
    })).min(1, { message: "Selecione ao menos um produto para continuar" }),
}).refine(data => {
    const datas = data.transactions.map(t => t.fromAt.toDateString())
    return new Set(datas).size === datas.length
}, {
    message: "Datas de parcelas repetidas",
    path: ["total"]
}).refine((data) => {
    const transactions = data.transactions.reduce((acc, t) => acc + t.amount, 0)
    return Math.abs(transactions - data.total) < 0.01
}, {
    message: "A soma das parcelas não bate com o total da compra",
    path: ["total"]
})

export type UpsertCartSchema = z.infer<typeof upsertCartSchema>

export const DEFAULT_NEW_TRANSACTION: UpsertCartSchema['transactions'][number] = {
    amount: 0,
    fromAt: new Date(),
    periodId: 0,
    bankId: 0,
}

export const DEFAULT_NEW_OTHER_VALUES: UpsertCartSchema['otherValues'][number] = {
    price: 0,
    name: "Outro valor"
}