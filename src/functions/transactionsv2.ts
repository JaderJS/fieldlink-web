import { api } from "@/core/api"
import { UserProps } from "./user"
import { Bank } from "./banks"

export interface Transaction {
    id: number
    title: string
    type: 'INPUT' | 'OUTPUT'
    description?: string
    isDelete: boolean
    hasNfe: boolean
    value: number
    billed: boolean
    fileUrl?: string
    createdBy: UserProps
    updatedBy: UserProps
    bank: Bank
    period: {
        id: number
        name: string
    }
    periodAt: Date
    fromAt: Date
    createdAt: Date
    updatedAt: Date
}

export interface ResponseGetTransactions {
    transactions: Transaction[]
}

const getTransactions = async () => {
    const resp = await api.get<ResponseGetTransactions>(`/v2/transaction`)
    return resp.data
}

const createOneTransaction = async (body: any) => {
    const resp = await api.post(`/v2/transaction`, body)
    return resp.data
}

const updateTransaction = async (id: number, body: any) => {
    const resp = await api.post(`/v2/transaction/update/${id}`, body)
    return resp.data
}

const upsertTransactionPeriod = async (body: any) => {
    const resp = await api.post(`/v2/transaction/upsert/period`, body)
    return resp.data
}

export { getTransactions, createOneTransaction, updateTransaction, upsertTransactionPeriod }