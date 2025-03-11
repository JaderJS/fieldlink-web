import { api } from "@/core/api"
import { Archive } from "./archives"
import { Station } from "./stations"
import { QueryFunctionContext } from "@tanstack/react-query"
import { Products } from "./productsv2"
import { ChannelSchema } from "./channels"

export interface Equipment {
    id: number
    nickname: string
    sn: string
    identifier: number
    product: Products
    archives: Archive[]
    station: Station[]
    channelSchema: ChannelSchema[]
}

const getEquipments = async (ctx: QueryFunctionContext<[string, { station: { id?: number } }?]>) => {
    const params = ctx.queryKey[1]
    const resp = await api.get<{ equipments: Equipment[] }>(`/equipment`, { params })
    return resp.data
}

const upsertEquipment = async (body: any) => {
    const resp = await api.post(`/equipment`, body)
    return resp.data
}

const deleteEquipment = async (id: number) => {
    const resp = await api.delete(`/equipment/${id}`)
    return resp.data
}

export { getEquipments, upsertEquipment, deleteEquipment }