import { z } from "zod"
import { RowSelectionState } from "@tanstack/react-table"
import { Product } from "./view.products"

export const upsertProductSchema = z.object({
    id: z.number().optional(),
    name: z.string(),
    pictureUrl: z.string().url(),
    description: z.string().optional(),
    price: z.coerce.number(),
    discountType: z.enum(['NONE', 'PERCENT', 'AMOUNT']).optional(),
    unity: z.enum(["UND", "m", "L", "g"]).default("UND"),
    discountValue: z.number().optional(),
    stock: z.coerce.number(),
    categoryId: z.coerce.number(),
}).and(z.union([
    z.object({ sale: z.coerce.number(), priceFn: z.undefined() }),
    z.object({ sale: z.undefined(), priceFn: z.string() })
])).refine(({ categoryId }) => categoryId === 0, { message: 'Por favor, selecione uma categoria' })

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