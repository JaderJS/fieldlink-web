import { api } from "@/core/api"

export interface Dashboard {
    totalBalance: number
    pmp: number
    pmr: number
    accountPayable: number
    transactionsOnPeriods: {
        name: string
        in: number
        out: number
    }[]
}

const getHealth = async () => {
    const resp = await api.get<Dashboard>(`/dashboard`)
    return resp.data
}

export { getHealth }