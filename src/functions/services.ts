import { api } from "@/core/api"

const upsertService = async (body: any) => {
    const resp = await api.post(`/service`, body)
    return resp.data
}

interface ResponseGetServices {
    services: {
        id: number
        title: string
    }[]
}

const getServices = async () => {
    const resp = await api.get<ResponseGetServices>(`/service/v2`)
    return resp.data
}

export { getServices, upsertService }