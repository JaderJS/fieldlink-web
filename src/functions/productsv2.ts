import { api } from "@/core/api"
import { UserProps } from "./user"
import { QueryFunctionContext } from "@tanstack/react-query"
import { Transaction } from "./transactions"

export interface Products {
    id: number
    name: string
    pictureUrl: string
    description?: string
    price: number,
    costValue: number,
    saleValue: number,
    discountType: 'NONE' | 'PERCENT' | 'AMOUNT'
    discountValue: number
    stock: number
    category: Category
    createdBy: UserProps
    updatedBy: UserProps
    createdAt: Date
    updatedAt: Date

    priceHistory: PriceHistory[]
}

interface PriceHistory {
    id: number
    constValue: number
    saleValue: number
    createdAt: Date
    createdBy: UserProps
}

export interface ResponseGetProducts {
    products: Products[]
    categories: Category[]
}

const getProducts = async () => {
    const resp = await api.get<ResponseGetProducts>('/v2/product')
    return resp.data
}


export interface ResponseGetProductsForTable {
    products: Products[]
    categories: Category[]
}
const getProductsForTable = async () => {
    const resp = await api.get<any>('/v2/product')
    return resp.data
}

const findProducts = async (ctx: QueryFunctionContext<[string, ids: number[]]>) => {
    const ids = ctx.queryKey[1]
    const resp = await api.get<ResponseGetProducts>(`/v2/product?ids=${ids}`)
    return resp.data
}

const upsertProduct = async (body: Partial<Products>) => {
    const resp = await api.post<Products>('/v2/product', body)
    return resp.data
}

const updateProduct = async (id: number, body: any) => {
    const resp = await api.post(`/v2/product/${id}/update`, body)
    return resp.data
}

export interface Category {
    id: number
    name: string
    slug: string
    tags: []
    parent: Category[]
    products: Products[]
}

interface ResponseGetCategories {
    categories: Category[]
}

const getCategories = async () => {
    const resp = await api.get<ResponseGetCategories>(`/v2/product/categories`)
    return resp.data
}

const createCategory = async (body: Partial<Category>) => {
    const resp = await api.post<{ category: Category }>(`/v2/product/category`, body)
    return resp.data
}


export interface Supplier {
    id: number
    name: string
}

const getSuppliers = async () => {
    const resp = await api.get<{ suppliers: Supplier[] }>(`/v2/product/suppliers`)
    return resp.data
}

//CART PURCHASE

export interface Cart {
    id: number
    status: 'INIT' | 'PROCESS' | 'FINISHED'
    createdAt: string,
    supplier: {
        id: number
        name: string
    }
    otherValues: { id: number, name: string, price: number }[]
    transaction: Transaction[]
    assignedBy: UserProps
    total: number
    isPayBeenCompleted: boolean
    productsOnCart: {
        price: number
        quantity: number
        product: Products
    }[]
}

const getPurchase = async (ctx: QueryFunctionContext<[string, number]>) => {

    const id = ctx.queryKey[1]

    const resp = await api.get<{ cart: Cart }>(`/v2/product/purchase/${id}`)
    const cart = {
        ...resp.data.cart,
        total: resp.data.cart.transaction.reduce((sum, t) => (sum + t.value), 0),
        isPayBeenCompleted: resp.data.cart.transaction.filter(t => t.billed).length !== 0
    }
    return { cart }
}

const getPurchases = async (ctx?: QueryFunctionContext<[string, { filters: { id: number | number[] } }?]>) => {

    const filters = ctx?.queryKey?.[1]?.filters

    const resp = await api.get<{ carts: Cart[] }>(`/v2/product/purchase`, { params: filters })
    const carts = resp.data.carts.map((cart) => ({
        ...cart,
        total: cart.transaction.reduce((sum, t) => (sum + t.value), 0),
        isPayBeenCompleted: cart.transaction.filter(t => t.billed).length !== 0
    }))
    return { carts }
}

const upsertPurchase = async (body: any) => {
    const resp = await api.post(`/v2/product/purchase`, body)
    return resp.data
}

const deletePurchase = async (id: number) => {
    const resp = await api.delete(`/v2/product/purchase/${id}`)
    return resp.data
}

// Orders / Sells

export interface Order {
    id: number
    status: 'INIT' | 'PROCESS' | 'FINISHED'
    createdAt: string
    client: {
        id: number
        name: string
    },
    total: number
    otherValues: { id: number, name: string, price: number }[]
    transactions: Transaction[],
    isPayBeenCompleted: Boolean,
    productsOnOrder: {
        price: number,
        quantity: number,
        product: Products
    }[]
}

const getOrders = async () => {
    const resp = await api.get<{ orders: Order[], categories: { name: string, orders: Order[] }[] }>(`/v2/product/orders`)
    const orders = resp.data.orders.map((order) => ({ ...order, isPayBeenCompleted: order.transactions.map(({ billed }) => billed).filter((billed) => billed).length !== 0 }))
    return { orders, categories: resp.data.categories }
}

const getOrder = async (ctx: QueryFunctionContext<[string, number]>) => {
    const id = ctx.queryKey[1]
    const resp = await api.get<{ order: Order }>(`/v2/product/order/${id}`)
    return resp.data
}

const upsertOrder = async (body: any) => {
    const resp = await api.post(`/v2/product/order`, body)
    return resp.data
}

const deleteOrder = async (id: number) => {
    const resp = await api.delete(`/v2/product/order/${id}`)
    return resp.data
}


export {
    getProducts,
    findProducts,
    updateProduct,
    getCategories,
    createCategory,
    upsertProduct,
    getSuppliers,

    getPurchase,
    getPurchases,
    upsertPurchase,
    deletePurchase,

    getOrders,
    getOrder,
    upsertOrder,
    deleteOrder,

    getProductsForTable
}