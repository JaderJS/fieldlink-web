import { api } from "@/core/api"

const getProducts = async () => {
    const resp = await api.get<{ products: Product[] }>('/product_')
    return resp.data
}

const upsertProduct = async (body: any) => {
    const resp = await api.post<{ product: Product }>('/product_', body)
    return resp.data
}

const deleteProduct = async (id: number) => { 
    const resp = await api.delete<{product:Product}>(`/product_/${id}`)
    return resp.data
}

export {
    getProducts,
    upsertProduct,
    deleteProduct
}