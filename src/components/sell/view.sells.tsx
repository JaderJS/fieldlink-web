'use client'

import { QUERY_KEY } from "@/core/keys"
import { getOrder, getOrders } from "@/functions/productsv2"
import { useQuery } from "@tanstack/react-query"
import { UpsertSell } from "./upsert.sell"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card"
import Link from "next/link"
import { Button } from "../ui/button"
import { formatToBRL } from "../utils"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Skeleton } from "../ui/skeleton"
import { Coins } from "lucide-react"

const ViewSells = () => {

    const { data, isFetched } = useQuery({
        queryKey: [QUERY_KEY.adm.getOrders],
        queryFn: getOrders,
        select: data => data.orders,
    })


    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data?.map((order) => (
                <Card key={order.id}>
                    <CardHeader>
                        <CardTitle>{order.client.name}</CardTitle>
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
            {!isFetched && <SkeletonViewSells />}
        </div>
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
        <>
            {Array.from({ length: 12 }).map((_, index) => (
                <Skeleton key={index} className="h-40" />
            ))}
        </>
    )
}

export { ViewSells, ViewSell }