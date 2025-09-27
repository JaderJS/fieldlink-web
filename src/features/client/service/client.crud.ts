import { api } from "@/core/api"
import { Client } from "../type"

const getClients = async () => {
    const resp = await api.get<{ clients: Client[] }>('/client')
    return resp.data
}

const getClient = async (id: number) => {
    const resp = await api.get<{ client: Client }>(`/client/${id}`)
    return resp.data
}

const upsertClients = async (body: any) => {
    const resp = await api.post<{ client: Client }>('/client', body)
    return resp.data
}

export {
    getClients,
    getClient,
    upsertClients
}