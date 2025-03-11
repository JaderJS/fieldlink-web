import { api } from "@/core/api"
import { Property } from "./properties"
import { Equipment } from "./equipment"
import { Group } from "./groups"

export interface Station {
    id: number
    content: string
    rx: number
    tx: number
    latitude: number
    longitude: number
    isActive: boolean
    property: Property
    equipments: Equipment[]
    groups: Group[]
    digital?: {
        id: number
        slot: number
        colorCode: number
    }
    analog?: {
        silent: 'CSQ' | 'TPL' | 'DPL_N' | 'DPL_I'
        encoder: number
        decoder: number
    }
}

const getStations = async () => {
    const resp = await api.get<{ stations: Station[] }>(`/property/stations`)
    return resp.data
}

const getStation = async (id: number) => {
    const resp = await api.get<{ station: Station }>(`/property/station/${id}`)
    return resp.data
}

export {
    getStations,
    getStation,
}