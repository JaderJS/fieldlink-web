import { z } from "zod"

export const upsertTransactionSchema = z.object({
    title: z.string().min(3),
    type: z.enum(['entrada', 'saída']),
    description: z.string().optional(),
    hasNfe: z.boolean().default(false),
    value: z.coerce.number(),
    billed: z.boolean().default(false),
    fileUrl: z.string().optional(),
    fromAt: z.coerce.date(),
    periodAt: z.coerce.date(),
    serviceId: z.coerce.number().optional(),
    companyId: z.coerce.number(),
    bankId: z.coerce.number()
})

export type UpsertTransactionSchema = z.infer<typeof upsertTransactionSchema>

export const DEFAULT: UpsertTransactionSchema = {
    title: 'Titulo',
    type: 'entrada',
    description: 'Descrição',
    hasNfe: false,
    value: 0,
    billed: false,
    fromAt: new Date(),
    periodAt: new Date(),
    companyId: 1,
    bankId: 1
}