import { UseFormReturn, useWatch } from "react-hook-form"
import { z } from "zod"

const DEFAULT_CONTENT = '<p>Caso necessário insira aqui informações úteis</p>'

export const upsertServiceSchema = z.object({
    id: z.coerce.number().optional(),
    name: z.string(),
    clientId: z.coerce.number().min(1, { message: "Por favor, selecione um cliente" }),
    content: z.string().default(DEFAULT_CONTENT),
    payment: z.object({
        method: z.enum(['INTEGRAL', 'INSTALLMENTS', 'OTHER']),
        total: z.coerce.number(),
        transactions: z.array(z.object({
            id: z.coerce.number().optional(),
            periodId: z.coerce.number().min(1, { message: "Por favor, selecione um período" }),
            fromAt: z.coerce.date(),
            value: z.coerce.number(),
            bankId: z.coerce.number().min(1, { message: "Por favor, selecione um banco" }),
        })).nonempty()
    }),
    works: z.array(z.object({
        id: z.coerce.number().optional(),
        title: z.string().min(3),
        description: z.string().optional(),
        content: z.string().default(DEFAULT_CONTENT),
        total: z.coerce.number(),
        hasOrder: z.boolean().default(false),
        order: z.object({
            id: z.coerce.number().optional(),
            status: z.enum(['PROCESS', 'INIT', 'FINISHED']),
            productsOnOrder: z.array(z.object({
                id: z.coerce.number(),
                quantity: z.coerce.number(),
                price: z.coerce.number(),
            })).optional(),
        }).optional(),
        otherValues: z.array(z.object({
            id: z.coerce.number().optional(),
            name: z.string(),
            price: z.coerce.number()
        })).optional(),
        schedule: z.object({
            startDate: z.coerce.date(),
            endDate: z.coerce.date(),
            notes: z.string().optional(),
            recurrencePattern: z.array(z.number()).length(7).optional()
        }).optional()
    })),
    schedule: z.object({
        startDate: z.coerce.date(),
        endDate: z.coerce.date().optional(),
    }).optional(),
    status: z.enum(['STARTED', 'PENDING', 'FINISHED', 'DROPPED'])
})

export const totalInWork = ({ index, form }: { index: number, form: UseFormReturn<UpsertServiceSchema> }) => {
    const work = useWatch({ control: form.control, name: `works.${index}` })
    const otherValues = work.otherValues?.reduce((sum, { price }) => sum + Number(price), 0) || 0
    const total = otherValues
    form.setValue(`works.${index}.total`, total)
    return total
}

export type UpsertServiceSchema = z.infer<typeof upsertServiceSchema>

export const DEFAULT: UpsertServiceSchema = {
    clientId: 0,
    content: DEFAULT_CONTENT,
    name: 'Novo serviço/venda',
    status: "STARTED",
    works: [{
        content: DEFAULT_CONTENT,
        hasOrder: false,
        title: "Novo trabalho",
        total: 0,
        schedule: {
            startDate: new Date(),
            endDate: new Date()
        }
    }],
    payment: {
        total: 0,
        method: "OTHER",
        transactions: [{ value: 0, bankId: 0, fromAt: new Date(), periodId: 0 }]
    }
}

export const NEW_WORK: NonNullable<UpsertServiceSchema['works']>[number] = {
    title: 'Novo trabalho',
    hasOrder: false,
    content: DEFAULT_CONTENT,
    total: 0,
    schedule: {
        endDate: new Date(),
        startDate: new Date()
    }
}

export const NEW_ORDER: NonNullable<UpsertServiceSchema['works']>[number]['order'] = {
    productsOnOrder: [],
    status: 'INIT',
}

export const NEW_OTHER_VALUE: NonNullable<NonNullable<UpsertServiceSchema['works']>[number]['otherValues']>[number] = {
    name: "Outro valor",
    price: 0
}

export const NEW_TRANSACTION: NonNullable<UpsertServiceSchema['payment']>['transactions'][number] = {
    value: 0,
    periodId: 0,
    bankId: 0,
    fromAt: new Date()
}

