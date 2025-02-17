import { api } from "@/core/api"
import { UserProps } from "./user"
import { QueryFunctionContext } from "@tanstack/react-query"
import qs from 'qs'

export interface Archive {
    cuid: string
    title: string
    size: string
    type: string
    path: string
    pathUrl: string
    owner: UserProps
    createdBy: UserProps
    updatedBy: UserProps
    createdAt: Date
    updatedAt: Date
}

interface Filters {
    transaction?: {
        id?: number
    }
}

const getArchives = async (ctx?: QueryFunctionContext<[string, { filters?: Filters }?]>) => {
    const filters = ctx?.queryKey[1]
    const resp = await api.get<{ archives: Archive[] }>(`/archive`, {
        params: filters,
        paramsSerializer: (params) => qs.stringify(params, { arrayFormat: 'brackets' }),
    })
    return resp.data
}

const upsertArchive = async (body: any) => {
    const resp = await api.post(`/archive`, body)
    return resp.data
}

interface ResponseUploadArchive {
    size: string
    type: string
    path: string
    pathUrl: string
}

const uploadArchive = async (formData: FormData) => {
    const resp = await api.post<ResponseUploadArchive>(`/archive/upload`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        }
    })
    return resp.data
}

export { getArchives, uploadArchive, upsertArchive }