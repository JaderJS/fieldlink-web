'use client'

import { KEYS } from "@/core/keys"
import { useQuery } from "@tanstack/react-query"
import { getOrders } from "../services/crud"
import { CreateOrderBtn } from "./create.order"
import { KanbanProvider } from "@/features/kanban/providers/kanban.provider"
import { KanbanColumn } from "@/features/kanban/components/comp/column/kanban.column"
import { KanbanHeader } from "@/features/kanban/components/comp/header/kanban.header"
import { KanbanBoard } from "@/features/kanban/components/comp/board/kanban.board"
import { KanbanItem } from "@/features/kanban/components/comp/item/kanban.item"
import { formatToBRL } from "@/functions/utils"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Order } from "../types"
import { useOrders } from "../hooks/use.orders"

export const ViewOrders = () => {

    const { data: orders } = useOrders()

    if (!orders) return null

    return (
        <>
            <CreateOrderBtn />
            <KanbanProvider
                data={orders.map(o => ({ ...o, id: String(o.id) }))}
                groupBy={"flag"}
            >
                {(column) => (
                    <KanbanBoard id={column.id} key={column.id}>
                        <KanbanHeader>
                            <div className="flex items-center gap-2">
                                <div
                                    className="h-2 w-2 rounded-full"
                                />
                                <span>{column.name}</span>
                            </div>
                        </KanbanHeader>
                        <KanbanColumn<Order> id={column.id} title={column.name} items={column.items}>
                            {(item) => (
                                <KanbanItem key={item.id} id={item.id} name={String(item.id)} >
                                    <p className="font-medium">{item.title}</p>
                                    <p>client {item.client.name}</p>
                                    <p>{formatToBRL(item.total)}</p>
                                    <Button className="" variant={"link"} asChild>
                                        <Link href={`/order/${item.id}`}>Ver mair</Link>
                                    </Button>
                                </KanbanItem>
                            )}
                        </KanbanColumn>
                    </KanbanBoard>

                )}
            </KanbanProvider>
        </>
    )
}