import { Order } from "@/features/order/types"
import { Property } from "@/features/properties/types"

export interface Client {
    id: number
    name: string
    property: string
    properties: Property
    orders: Order[]
    summary: {
        openOrders: Order[]
        lastOrder?: Order
        firstOrder?: Order
        total: {
            spent: number
            open: number
        }
    }
}