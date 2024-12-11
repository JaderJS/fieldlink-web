import { api } from "@/core/api"

export type Product = {
    _id: string
    name: string
    description: string
    quantity: number
    price: number
    tags: string[]
    thumbUrl: string
    unit: string[]
    minStock: number
    additionalImages: string[]
    createBy: UserProps
    updatedBy: UserProps
}

interface UserProps {
    _id: string
    isActive: boolean
    name: string
    email: string
    createdAt: Date
    avatarUrl: string
    role: "user" | "admin" | "root"
}

type ResponseGetProducts = {
    products: Product[]
    tags: string[]
}
const getProducts = async () => {
    const resp = await api.get<ResponseGetProducts>(`/product`)
    return resp.data
}

const upsertProduct = async (body: any) => {
    const resp = await api.post(`/product`, body)
    return resp.data
}

const safeDelete = async (_id: string) => {
    const resp = await api.post(`/product/${_id}/delete`)
    return resp.data
}
export { getProducts, upsertProduct, safeDelete }