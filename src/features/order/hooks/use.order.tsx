'use client'

import { KEYS } from "@/core/keys"
import { useQuery } from "@tanstack/react-query"
import { getOrderById } from "../services/crud.order"
import { Order } from "../types"

export const useOrder = ({ order, initialData }: { order: Pick<Order, "id">, initialData?: Order }) => {
    return useQuery({
        queryKey: KEYS.order.getById(order.id),
        queryFn: getOrderById,
        select: data => data.order,
        initialData: { order: initialData }
    })
}