import { api } from "@/core/api"

interface ResponseGetAllPeriods {
    periods: {
        id: number
        name: string
    }[]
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