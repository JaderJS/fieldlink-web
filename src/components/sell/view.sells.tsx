'use client'

import { QUERY_KEY } from "@/core/keys"
import { Cart, deleteOrder, deletePurchase, getOrder, getOrders, Order } from "@/functions/productsv2"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card"
import Link from "next/link"
import { Button } from "../ui/button"
import { formatToBRL } from "../utils"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Skeleton } from "../ui/skeleton"
import { Coins, Loader, MoreVertical, Trash } from "lucide-react"
import { UpsertSell } from "./upsert.sell"
import { useAuth } from "@/providers/auth"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { ReactNode } from "react"

const LEGEND_STATUS = {
    "BILLED": "Faturado",
    "INIT": "Iniciado",
    "PROCESS": "Processando",
    "FINISHED": "Finalizado"
}

const ViewSells = () => {

    const { data: categories, isFetched } = useQuery({
        queryKey: [QUERY_KEY.adm.getOrders],
        queryFn: getOrders,
        select: data => data.categories,
    })

    if (!isFetched) {
        return <SkeletonViewSells />
    }

    return (
        <main className="grid grid-cols-4 gap-2">
            {categories?.map((category) => (
                <div key={category.name} className="bg-muted rounded-lg flex flex-col p-4 gap-4">
                    <p className="text-xl">{LEGEND_STATUS[category.name as keyof typeof LEGEND_STATUS]}</p>
                    {category.orders?.map((order) => (
                        <Card key={order.id}>
                            <CardHeader>
                                <CardTitle className="flex justify-between items-center">
                                    <span>{order.client.name}</span>
                                    <MoreActions order={order}>
                                        <Button variant="ghost" size="icon"><MoreVertical /></Button>
                                    </MoreActions>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col">
                                <div className="flex gap-x-3">
                                    <span>{formatToBRL(order.transactions.reduce((acc, { value }) => acc + value, 0))}</span>
                                    {order.isPayBeenCompleted && <Coins className="text-yellow-500" />}
                                </div>
                                <Button asChild variant="link">
                                    <Link href={`/adm/sell/${order.id}`}>Ver mais</Link>
                                </Button>
                            </CardContent>
                            <CardFooter className="flex justify-between text-muted-foreground text-sm">
                                <span >{order.id}</span>
                                <span>{formatDistanceToNow(order.createdAt, { locale: ptBR })}</span>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            ))}
        </main>
    )
}

const MoreActions = ({ children, order }: { children: ReactNode, order: Order }) => {

    const { hasPermission, user } = useAuth()
    const queryClient = useQueryClient()


    const { mutateAsync: deleteCartFn } = useMutation({
        mutationFn: deleteOrder,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getOrders] })
        }
    })

    if (!user) return null

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    {children}
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                    <DropdownMenuItem
                        onClick={() => deleteCartFn(order.id)}
                        disabled={!hasPermission(user, "order", "delete",)}
                    >
                        <Trash />Remover
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    )
}


const ViewSell = ({ id }: { id: number }) => {

    const { data } = useQuery({
        queryKey: [QUERY_KEY.adm.getOrders, id],
        queryFn: getOrder,
        select: data => data.order,
    })

    return (
        <div className="p-6">
            {data && <UpsertSell order={data} />}
        </div>
    )
}

const SkeletonViewSells = () => {
    return (
        <main className="grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="bg-muted rounded-lg flex flex-col p-4 gap-4">
                    {Array.from({ length: 3 }).map((_, index) => (<Skeleton key={index} className="h-40" />))}
                </div>
            ))}
        </main>
    )
}

export { ViewSells, ViewSell }