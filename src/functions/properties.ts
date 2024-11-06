import { api } from "@/core/api"

interface Property {
    _id: string
    name: string
    manager: string
    sites?: {
        frequency: {
            rx: number
            tx: number
        }
        system?: {
            analog?: {
                type: string
                encoder?: number
                decoder?: number
            }
            digital?: {
                colorCode: number
                slot: number
            }
        }
        _id: string
    }[]
    createdAt: string
    updatedAt: string
    __v: number
}

interface RespGetAllProperties {
    properties: Property[]
}

export const getAllProperties = async () => {
    const resp = await api.get<RespGetAllProperties>(`/property/find-many`)
    return resp.data
}

interface RespGetProperty {
    property: Property
}

export const getProperty = async (_id: string) => {
    const resp = await api.get<RespGetProperty>(`/property/${_id}`)
    return resp.data
}