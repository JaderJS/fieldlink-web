import { api } from "@/core/api"

export interface Period {
    id: number
    name: string
}

interface ResponseGetAllPeriods {
    periods: Period[]
}

const getAllPeriods = async () => {
    const resp = await api.get<ResponseGetAllPeriods>(`/period`)
    return resp.data
}

const createOnePeriod = async () => {
    const resp = await api.post(`/period`)
    return resp.data
}

export { getAllPeriods, createOnePeriod }