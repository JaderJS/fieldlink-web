import { api } from "@/core/api"

export interface Bank {
    id: number
    name: string
    pix: string
    isDefault: boolean
    createdAt: Date
    updatedAt: Date
    limitBankingMovements: number
    limitBankingMovementsMonth: number
}

interface ResponseGetBanks {
    banks: Bank[]
}

const getBanks = async () => {
    const resp = await api.get<ResponseGetBanks>('/bank')
    return resp.data
}

export { getBanks }