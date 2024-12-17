import { api } from "@/core/api"

interface BankProps {
    _id: string
    name: string
}

interface UserProps {
    _id: string
    email: string
    name: string
    avatarUrl: string
}

interface ServiceProps {

}

export interface Transaction {
    _id: string
    title: string
    description: string
    amount: number
    type: 'Entrada' | 'Saida'
    month: Date | string
    bank: BankProps
    createdBy: UserProps
    updatedBy: UserProps
    updatedAt: Date | string
    service: ServiceProps
    documents: {
        name: string
        description: string
        file: {
            title: string
            pathUrl: string
        }
        createdBy: UserProps
        updatedBy: UserProps
    }[]
    markdownContent: string
    hasNfe: boolean
    billed: boolean
    isDelete: boolean
}

export interface ResponseGetTransactions {
    company: {
        transactions: Transaction[]
    }
}

const getTransactions = async (_id: string) => {
    const resp = await api.get<ResponseGetTransactions>(`/transaction/${_id}`)
    return resp.data
}

export { getTransactions }