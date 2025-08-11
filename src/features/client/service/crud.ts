import { api } from "@/core/api"

const getClients = async () => {
    const resp = await api.get<{ clients: Client[] }>('/client')
    return resp.data
}

const upsertClients = async (body: any) => {
    const resp = await api.post<{ client: Client }>('/client', body)
    return resp.data
}

export {
    getClients,
    upsertClients
}