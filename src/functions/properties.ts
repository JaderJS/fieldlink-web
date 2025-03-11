import { api } from "@/core/api"
import { Station } from "./stations"

export interface Property {
    id: number
    title: string
    clientId: number
    station: Station[]
    createdAt: string
    updatedAt: string
    client: {
        name: string
        property: string
    }
}


interface RespGetAllProperties {
    properties: Property[]
}

const getProperties = async () => {
    const resp = await api.get<RespGetAllProperties>(`/property`)
    return resp.data
}

const getProperty = async (_id: string) => {
    const resp = await api.get<{ property: Property }>(`/property/${_id}`)
    return resp.data
}

interface BodyCreateOneProperty {
    name: string
    manager: string
}

const createOneProperty = async (body: BodyCreateOneProperty) => {
    const resp = await api.post(`/property`, body)
    return resp.data
}

export { getProperty, getProperties, createOneProperty }