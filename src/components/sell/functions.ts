import { z } from "zod";

export const upsertOrderSchema = z.object({
    id: z.coerce.number().optional(),
    clientId: z.coerce.number({ message: 'Por favor, Informe o cliente', }),
    status: z.enum(['INIT', 'PROCESS', 'FINISHED'], { message: 'Por favor, Selecione o status da ordem' }),
    total: z.coerce.number().optional(),
    payment: z.object({
        bankId: z.coerce.number(),
        method: z.enum(['INTEGRAL', 'INSTALLMENTS', 'OTHER']).default('INTEGRAL'),
        transactions: z.array(z.object({
            id: z.coerce.number().optional(),
            value: z.coerce.number(),
            fromAt: z.coerce.date(),
            periodId: z.coerce.number().optional()
        })).optional(),
    }),
    products: z.array(z.object({
        id: z.coerce.number(),
        price: z.coerce.number(),
        quantity: z.coerce.number()
    })).nonempty({ message: 'Por favor, Selecione ao menos um produto para gerar a ordem' }),
    otherValues: z.array(z.object({
        id: z.coerce.number().optional(),
        name: z.string(),
        price: z.coerce.number(),
    })).optional()
}).transform(({ total, payment, ...args }) => {

    const calc = Number(args.otherValues?.reduce((acc, { price }) => acc + price, 0)) +
        Number(args.products.reduce((acc, { quantity, price }) => acc + (quantity * price), 0))

    const totalCalc = !isNaN(calc) ? calc : 0

    if (!total) {
        total = totalCalc
    }

    if (payment?.method === 'INTEGRAL') {
        if (payment.transactions?.length === 0) {
            payment.transactions = [
                { value: total, fromAt: new Date() }
            ]
        }

    }

    return { ...args, total, payment }
})

export type UpsertOrderSchema = z.infer<typeof upsertOrderSchema>

export const DEFAULT_OTHER_VALUES: NonNullable<UpsertOrderSchema['otherValues']>[number] = {
    name: "Outros valores",
    price: 0
}

export const DEFAULT_TRANSACTION: NonNullable<NonNullable<UpsertOrderSchema['payment']>['transactions']>[number] = {
    value: 0,
    periodId: 1,
    fromAt: new Date()
}