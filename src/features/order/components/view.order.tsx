'use client'

import { KEYS } from "@/core/keys"
import { useQuery } from "@tanstack/react-query"
import { getOrders } from "../services/crud"
import Link from "next/link"
import { CreateOrderBtn } from "./create.order"
import { KanbanBoard, KanbanCard, KanbanCards, KanbanHeader, KanbanProvider } from "@/components/ui/kibo-ui/kanban"
import { faker } from "@faker-js/faker"
import { useMemo, useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

export const ViewOrders = ({ orders }: { orders: Order[] }) => {
    const { data: ordersQuery } = useQuery({
        queryKey: KEYS.order.getAll(),
        queryFn: getOrders,
        initialData: { orders: orders }
    })

    return (
        <>
            <CreateOrderBtn />

            {ordersQuery.orders.map((order) => (
                <Link key={order.id} href={`/order/${order.id}`}>
                    <Card key={order.id}>
                        <CardHeader>
                            <CardTitle>{order.title}</CardTitle>
                            <CardDescription>{order.total}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button variant="link">
                                Ver mais
                            </Button>
                        </CardContent>
                        <CardFooter>
                            <span className="text-xs">há {formatDistanceToNow(order.updatedAt, { locale: ptBR })}</span>
                        </CardFooter>
                    </Card>
                </Link>
            ))}
        </>
    )
}