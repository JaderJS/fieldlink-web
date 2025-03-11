import { z } from "zod"

export const upsertCartSchema = z.object({
    id: z.coerce.number().optional(),
    cart: z.object({
        id: z.coerce.number().optional(),
        status: z.enum(['PROCESS', 'INIT', 'FINISHED']),
        productsOnCart: z.array(z.object({
            id: z.coerce.number(),
            quantity: z.coerce.number(),
            price: z.coerce.number(),
        })).min(1),
    }),
    otherValues: z.array(z.object({
        id: z.coerce.number().optional(),
        name: z.string(),
        price: z.coerce.number()
    })).optional(),
    supplierId: z.coerce.number(),
    payment: z.object({
        method: z.enum(['INTEGRAL', 'INSTALLMENTS', 'OTHER']).default('INTEGRAL'),
        total: z.coerce.number(),
        transactions: z.array(z.object({
            id: z.coerce.number().optional(),
            value: z.coerce.number(),
            bankId: z.coerce.number().min(0, { message: "Por favor, selecione um banco" }),
            fromAt: z.coerce.date(),
            periodId: z.coerce.number().min(0, { message: "por favor, selecione um período" })
        })).nonempty(),
    })
})

export type UpsertCartSchema = z.infer<typeof upsertCartSchema>

export const DEFAULT: UpsertCartSchema = {
    cart: {
        status: 'INIT',
        productsOnCart: []
    },
    supplierId: 0,
    payment: {
        total: 0,
        method: "OTHER",
        transactions: [{ value: 0, bankId: 0, fromAt: new Date(), periodId: 0 }]
    }
}

export const DEFAULT_TRANSACTION: NonNullable<NonNullable<UpsertCartSchema['payment']>['transactions']>[number] = {
    value: 0,
    bankId: 0,
    periodId: 1,
    fromAt: new Date()
}

export const DEFAULT_OTHER_VALUES: NonNullable<UpsertCartSchema['otherValues']>[number] = {
    name: "Outros valores",
    price: 0
}

export const NEW_TRANSACTION: NonNullable<UpsertCartSchema['payment']>['transactions'][number] = {
    value: 0,
    periodId: 0,
    bankId: 0,
    fromAt: new Date()
}

export const NEW_OTHER_VALUE: NonNullable<UpsertCartSchema['otherValues']>[number] = {
    name: "Outro valor",
    price: 0
}
