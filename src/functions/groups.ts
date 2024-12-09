import { UpsertOneGroupSchema } from "@/components/groups/control/upsert.group.inproperty"
import { api } from "@/core/api"
import { QueryFunctionContext } from "@tanstack/react-query"

interface RespGetAllGroups {
    groups: GroupsProps[]
}
export interface GroupsProps {
    _id: string
    id: number
    name: string
    type: string
    description?: string
    updatedAt: Date
}

const getAllGroups = async (ctx: QueryFunctionContext<[string, { property_id?: string }]>) => {
    const resp = await api.get<RespGetAllGroups>(`/group`, {
        params: { property_id: ctx.queryKey[1].property_id }
    })
    return resp.data
}

interface ResponseGetGroupByProperty {
    groups: GroupsProps[]
}

const getGroupsByProperty = async (ctx: QueryFunctionContext<[string, { property_id: string }]>) => {
    const resp = await api.get<ResponseGetGroupByProperty>(`/group/in-property/${ctx.queryKey[1].property_id}`)
    return resp.data
}

const createOneGroup = async (body: UpsertOneGroupSchema) => {
    const resp = await api.post(`/group`, body)
    return resp
}

const deleteOneGroup = async ({ property_id, group_id }: { property_id: string, group_id: string }) => {
    const resp = await api.delete(`/group/${group_id}/property/${property_id}`)
    return resp.data
}

export { getAllGroups, getGroupsByProperty, createOneGroup, deleteOneGroup }