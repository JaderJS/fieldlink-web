import { api } from "@/core/api"
import { UserProps } from "./user"
import { Bank } from "./banks"
import { QueryFunctionContext } from "@tanstack/react-query"
import { Order, Products } from "./productsv2"
import { Service } from "./services"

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
    periodId: number
    bankId: number
    period: {
        id: number
        name: string
    }
    content: string
    periodAt: Date
    fromAt: Date
    createdAt: Date
    updatedAt: Date
    company: any
    bank: Bank
    service?: Service
    cart?: Cart
    order?: Order

}

interface Cart {
    id: number
    status: 'PROCESS' | 'INIT' | 'FINISHED'
    supplier: {
        id: number
        name: string
    }
    products: {
        price: number
        quantity: number
        product: Products
    }[]
}

export interface ResponseGetTransactions {
    transactions: Transaction[]
}

const getTransactions = async () => {
    const resp = await api.get<ResponseGetTransactions>(`/v2/transaction`)
    return resp.data
}

interface ResponseGetTransaction {
    transaction: Transaction
}

const getTransaction = async (ctx: QueryFunctionContext<[string, { id: number }]>) => {
    const id = ctx.queryKey[1].id
    const resp = await api.get<ResponseGetTransaction>(`/v2/transaction/${id}`)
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

export { getTransactions, getTransaction, createOneTransaction, updateTransaction, upsertTransactionPeriod }