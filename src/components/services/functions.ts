import { z } from "zod"

const DEFAULT_CONTENT = '<p>Caso necessário insira aqui informações úteis</p>'

export const upsertServiceSchema = z.object({
    id: z.coerce.number().optional(),
    name: z.string().min(3),
    clientId: z.coerce.number(),
    description: z.string().min(3).optional(),
    content: z.string().default(DEFAULT_CONTENT),
    total: z.coerce.number(),
    scheduler: z.object({
        startTime: z.coerce.date(),
        endTime: z.coerce.date(),
    }),
    payment: z.object({
        method: z.enum(['INTEGRAL', 'INSTALLMENTS', 'OTHER']),
        bankId: z.coerce.number(),
        transactions: z.array(z.object({
            id: z.coerce.number().optional(),
            periodId: z.coerce.number(),
            fromAt: z.coerce.date(),
            value: z.coerce.number()
        })).nonempty()
    }),
    works: z.array(z.object({
        id: z.coerce.number().optional(),
        title: z.string().min(3),
        description: z.string().optional(),
        content: z.string().default(DEFAULT_CONTENT),
        products: z.array(z.object({
            id: z.coerce.number(),
            quantity: z.coerce.number(),
            price: z.coerce.number(),
        })).optional(),
        otherValues: z.array(z.object({
            id: z.coerce.number().optional(),
            name: z.string(),
            price: z.coerce.number()
        })).optional(),
        files: z.array(z.object({
            pathUrl: z.string().url(),
            size: z.string().min(3),
            contentType: z.string().min(3)
        })).optional(),
        local: z.array(z.coerce.string()).optional(),
        schedule: z.object({
            startDate: z.date(),
            endDate: z.date(),
            notes: z.string().optional(),
            recurrencePattern: z.array(z.number()).length(7).optional()
        }).optional()
    })),
    status: z.enum(['STARTED', 'PENDING', 'FINISHED', 'DROPPED']).default('STARTED')
})

export type UpsertServiceSchema = z.infer<typeof upsertServiceSchema>

export const DEFAULT: UpsertServiceSchema = {
    name: 'Manutenção/serviço',
    clientId: 0,
    total: 0,
    description: 'Manutenção/serviço',
    content: DEFAULT_CONTENT,
    status: 'STARTED',
    scheduler: {
        startTime: new Date(),
        endTime: new Date()
    },
    payment: {
        bankId: 0,
        method: 'INTEGRAL',
        transactions: [{ value: 0, fromAt: new Date(), periodId: 0 }]
    },
    works: [{
        title: 'Serviço',
        content: DEFAULT_CONTENT,
        schedule: {
            endDate: new Date(),
            startDate: new Date(),
        },
    }]
}

export const DEFAULT_TRANSACTION: NonNullable<UpsertServiceSchema['payment']>['transactions'][number] = {
    value: 0,
    periodId: 0,
    fromAt: new Date()
}

export const DEFAULT_SERVICE: UpsertServiceSchema['works'][number] = {
    title: 'Serviço',
    content: DEFAULT_CONTENT,
    schedule: {
        endDate: new Date(),
        startDate: new Date(),
    }
}