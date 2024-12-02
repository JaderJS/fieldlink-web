import { api } from "@/core/api"

export interface Property {
    _id: string
    name: string
    manager: string
    sites?: Site[]
    equipments?: Equipments[]
    createdAt: string
    updatedAt: string
    __v: number
}

export interface Equipments {
    _id: string
    id: number
    sn: string
    files: any[]
    groups: any[]
    model: {
        _id: string
        type: 'mobile' | 'portable' | 'repeater'
        model: string
        manufacturer: string
        profileUrl: string
        createdAt: Date
        updatedAt: Date
    }
    createdAt: Date
    updatedAt: Date
}

export interface Site {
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
    },
    coordinate?: {
        name: string
        location: {
            coordinates: number[]
            type: string
        }
    }
    _id: string
}

interface RespGetAllProperties {
    properties: Property[]
}

const getAllProperties = async () => {
    const resp = await api.get<RespGetAllProperties>(`/property/find-many`)
    return resp.data
}

interface RespGetProperty {
    property: Property
}

const getProperty = async (_id: string) => {
    const resp = await api.get<RespGetProperty>(`/property/${_id}`)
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

export { getProperty, getAllProperties, createOneProperty }