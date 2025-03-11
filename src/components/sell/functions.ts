import { z } from "zod"

export const upsertOrderSchema = z.object({
    id: z.coerce.number().optional(),
    status: z.enum(['PROCESS', 'INIT', 'FINISHED']),
    productsOnOrder: z.array(z.object({
        id: z.coerce.number(),
        quantity: z.coerce.number(),
        price: z.coerce.number(),
    })).min(1),
    otherValues: z.array(z.object({
        id: z.coerce.number().optional(),
        name: z.string(),
        price: z.coerce.number()
    })).optional(),
    clientId: z.coerce.number(),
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

export type UpsertOrderSchema = z.infer<typeof upsertOrderSchema>

export const DEFAULT: UpsertOrderSchema = {
    status: 'INIT',
    productsOnOrder: [],
    clientId: 0,
    payment: {
        total: 0,
        method: "OTHER",
        transactions: [{ value: 0, bankId: 0, fromAt: new Date(), periodId: 0 }]
    }
}

export const DEFAULT_TRANSACTION: NonNullable<NonNullable<UpsertOrderSchema['payment']>['transactions']>[number] = {
    value: 0,
    bankId: 0,
    periodId: 1,
    fromAt: new Date()
}

export const DEFAULT_OTHER_VALUES: NonNullable<UpsertOrderSchema['otherValues']>[number] = {
    name: "Outros valores",
    price: 0
}

export const NEW_TRANSACTION: NonNullable<UpsertOrderSchema['payment']>['transactions'][number] = {
    value: 0,
    periodId: 0,
    bankId: 0,
    fromAt: new Date()
}

export const NEW_OTHER_VALUE: NonNullable<UpsertOrderSchema['otherValues']>[number] = {
    name: "Outro valor",
    price: 0
}
