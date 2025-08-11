import { api } from "@/core/api"

const getBanks = async () => {
    const resp = await api.get<{ banks: Bank[] }>(`/bank`)
    return resp.data
}

export { getBanks }
