import { api } from "@/core/api"

const getCarts = async () => {
    const resp = await api.get<{ carts: Cart[] }>(`/cart`)
    return resp.data
}

const getCartById = async (id: number) => {
    const resp = await api.get<{ cart: Cart }>(`/cart/${id}`)
    return resp.data
}
const upsertCart = async (body: any) => {
    const resp = await api.post<{ cart: Cart }>(`/cart`,body)
    return resp.data
}

const deleteCart = async (id: number) => {
    const resp = await api.delete<{ cart: Cart }>(`/cart/${id}`)
    return resp.data
}

export {
    getCarts,
    getCartById,
    upsertCart,
    deleteCart
}