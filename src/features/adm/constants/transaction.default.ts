import { UpsertTransactionSchema } from "../schemas/transaction.schema"

export const DEFAULT_CONTENT_IN_TRANSACTION = "<p className='text-muted-foreground'>Caso deseja, adicione algo aqui!</p>"

export const DEFAULT_TRANSACTION: UpsertTransactionSchema = {
    title: 'Nova transação',
    type: 'INPUT',
    description: 'Descrição',
    hasNfe: false,
    value: 0,
    billed: false,
    fromAt: new Date(),
    periodId: 0,
    content: DEFAULT_CONTENT_IN_TRANSACTION,
    companyId: 1,
    bankId: 1
}