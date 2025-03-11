import { api } from "@/core/api"
import { QueryFunctionContext } from "@tanstack/react-query"

export interface Group {
    id: number
    title: string
    type: string
    identifier: number
    updatedAt: Date
    createdAt: Date
}

const getGroups = async (ctx: QueryFunctionContext<[string, { station: { id?: number } }?]>) => {
    const query = ctx.queryKey[1]

    const resp = await api.get<{ groups: Group[] }>(`/group`, { params: query })
    return resp.data
}

const upsertGroup = async (body: any) => {
    const resp = await api.post(`/group`, body)
    return resp
}

const deleteGroup = async (id: number) => {
    const resp = await api.delete(`/group/${id}`)
    return resp.data
}

export { getGroups, upsertGroup, deleteGroup }