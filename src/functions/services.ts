import { api } from "@/core/api"

const upsertService = async (body: any) => {
    const resp = await api.post(`/service`, body)
    return resp.data
}

export { upsertService }