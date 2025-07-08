import { api } from "@/core/api"
import { Doc } from "./types"

const getDocs = async () => {
    const resp = await api.get<{ docs: Doc[] }>(`/doc`)
    return resp.data
}
const getDocByCuid = async (cuid: string) => {
    const resp = await api.get<{ doc: Doc }>(`/doc/${cuid}`)
    return resp.data.doc
}
const upsertDoc = async (data: any) => {
    const resp = await api.post<{ doc: Doc }>(`/doc`, data)
    return resp.data.doc
}
const safeDeleteDoc = async (id: number) => { }
const deleteDoc = async (id: number) => { }

export {
    getDocs,
    getDocByCuid,
    upsertDoc,
    safeDeleteDoc,
    deleteDoc
}