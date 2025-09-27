import { api } from "@/core/api"
import { Property } from "../types"

const getProperties = async () => {
    const { data } = await api.get<{ properties: Property[] }>(`/properties`)
    return data
}

const upsertProperty = async () => {
    const { data } = await api.post<{ property: Property }>(`/properties`)
    return data
}

export {
    getProperties,
    upsertProperty
}