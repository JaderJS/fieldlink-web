import { Transaction } from "@/functions/transactions"
import { z } from "zod"

const upsertTransactionSchema = z.object({
    transactions: z.array(z.object({
        _id: z.string(),
        amount: z.coerce.number()
    }))
})

type UpsertTransactionSchema = z.infer<typeof upsertTransactionSchema>

const DEFAULT_TRANSACTION: Transaction = {
    _id: '',
    amount: 0,
    bank: {
        _id: '',
        name: ''
    },
    billed: false,
    createdBy: {
        _id: '',
        avatarUrl: '',
        email: '',
        name: ''
    },
    description: '',
    documents: [],
    hasNfe: false,
    isDelete: false,
    markdownContent: '',
    month: new Date('2024'),
    service: [],
    title: '',
    type: 'Entrada',
    updatedAt: new Date(),
    updatedBy: {
        _id: '',
        avatarUrl: '',
        email: '',
        name: ''
    }

}

export { DEFAULT_TRANSACTION }