'use client'

import { KEYS } from "@/core/keys"
import { useQuery } from "@tanstack/react-query"
import { getOrders } from "../services/crud"
import Link from "next/link"
import { CreateOrderBtn } from "./create.order"

export const ViewOrders = ({ orders }: { orders: Order[] }) => {
    const { data } = useQuery({
        queryKey: KEYS.order.getAll(),
        queryFn: getOrders,
        initialData: { orders: orders }
    })

    return (
        <>
            <CreateOrderBtn />
            {data.orders.map((order) => (
                <Link key={order.id} href={`/order/${order.id}`}>{order.id}</Link>
            ))}
        </>
    )
}