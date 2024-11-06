import { api } from "@/core/api"

interface RespGetAllGroups {
    groups: {
        _id: string
        id: number
        __v: number
        name: string
        type: string
        description?: string
    }[]
}

export const getAllGroups = async () => {
    const resp = await api.get<RespGetAllGroups>(`/group`)
    return resp.data
}

export const createOneGroup = async (body: any) => {
    const resp = await api.post(`/group`, body)
    return resp
}

export const deleteOneGroup = async (_id: string) => {
    const resp = await api.delete(`/group/${_id}`)
    return resp.data
}