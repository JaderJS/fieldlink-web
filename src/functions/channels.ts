import { api } from "@/core/api"
import { QueryFunctionContext } from "@tanstack/react-query"
import { Equipment } from "./equipment"


export interface ChannelSchema {
    id: number
    title: string
    content: string
    equipments?: Equipment[]
}

const getChannelsSchema = async (ctx: QueryFunctionContext<[string, { stationId: number }]>) => {
    const { stationId } = ctx.queryKey[1]
    const resp = await api.get<{ channelsSchema: ChannelSchema[] }>(`/property/station/${stationId}/channel`)
    return resp.data
}

const upsertChannelSchema = async ({ stationId, body }: { stationId: number, body: any }) => {
    const resp = await api.post(`/property/station/${stationId}/channel`, body)
    return resp.data
}

export {
    getChannelsSchema,
    upsertChannelSchema,
}