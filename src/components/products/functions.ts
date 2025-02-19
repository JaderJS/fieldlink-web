import { z } from "zod"
import { RowSelectionState } from "@tanstack/react-table"
import { Product } from "./view.products"

export const upsertProductSchema = z.object({
    id: z.number().optional(),
    name: z.string(),
    pictureUrl: z.string().url(),
    description: z.string().optional(),
    price: z.coerce.number(),
    sale: z.coerce.number(),
    discountType: z.enum(['NONE', 'PERCENT', 'AMOUNT']).optional(),
    unity: z.enum(["UND", "m", "L", "g"]).default("UND"),
    discountValue: z.number().optional(),
    stock: z.coerce.number(),
    categoryId: z.coerce.number().min(1, { message: "Por favor, selecione uma categoria" }),
})

export type UpsertProductSchema = z.infer<typeof upsertProductSchema>

export const DEFAULT: UpsertProductSchema = {
    name: "Nome do produto",
    pictureUrl: "https://thumb.ac-illust.com/b1/b170870007dfa419295d949814474ab2_t.jpeg",
    description: "",
    unity: "UND",
    price: 0,
    stock: 0,
    discountValue: 0,
    categoryId: 0,
    sale: 0,
    discountType: 'NONE'
}

export const rowSelectDefault = (products: Product[]) => {
    return products.reduce((acc, product, index) => {
        if (product.quantity > 0) {
            acc[index] = true
        }
        return acc
    }, {} as RowSelectionState)
}

export const pinDefault = (products: Product[]) => {
    const pin: string[] = products.reduce<string[]>((acc, product, index) => {
        if (product.quantity > 0) {
            return [...acc, String(index)]
        }
        return acc
    }, [])
    return pin
}

//CART

export const upsertCartSchema = z.object({
    id: z.coerce.number().optional(),
    products: z.array(z.object({
        id: z.coerce.number(),
        price: z.coerce.number(),
        quantity: z.coerce.number()
    })).nonempty({ message: 'Por favor, Selecione ao menos um produto para gerar a ordem' }),
    otherValues: z.array(z.object({
        id: z.coerce.number().optional(),
        name: z.string(),
        price: z.coerce.number()
    })).optional(),
    supplierId: z.coerce.number(),
    payment: z.object({
        bankId: z.coerce.number(),
        method: z.enum(['INTEGRAL', 'INSTALLMENTS', 'OTHER']).default('INTEGRAL'),
        transactions: z.array(z.object({
            id: z.coerce.number().optional(),
            value: z.coerce.number(),
            fromAt: z.coerce.date(),
            periodId: z.coerce.number().optional()
        })).nonempty(),
    })
})

export type UpsertCartSchema = z.infer<typeof upsertCartSchema>

export const DEFAULT_TRANSACTION: NonNullable<NonNullable<UpsertCartSchema['payment']>['transactions']>[number] = {
    value: 0,
    periodId: 1,
    fromAt: new Date()
}

export const DEFAULT_OTHER_VALUES: NonNullable<UpsertCartSchema['otherValues']>[number] = {
    name: "Outros valores",
    price: 0
}