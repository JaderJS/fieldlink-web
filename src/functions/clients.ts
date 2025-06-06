import { api } from "@/core/api"

export interface Client {
    id: number
    name: string
}

const getClients = async () => {
    const resp = await api.get<{ clients: Client[] }>(`/client`)
    return resp.data
}

export { getClients }