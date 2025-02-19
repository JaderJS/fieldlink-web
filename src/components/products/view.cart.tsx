'use client'

import { QUERY_KEY } from "@/core/keys"
import { getPurchases } from "@/functions/productsv2"
import { useQuery, useSuspenseQuery } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { formatToBRL } from "../utils"

const ViewCarts = () => {

    const { data } = useQuery({
        queryKey: [QUERY_KEY.adm.getCarts],
        queryFn: getPurchases,
        select: data => data.carts
    })

    return (
        <section className="flex flex-col gap-3 p-6">
            <Button asChild>
                <Link href="/adm/purchase/new">Nova compra</Link>
            </Button>
            <div className="flex flex-wrap gap-3">
                {data?.map((cart) => (
                    <Card key={cart.id} className="flex flex-col flex-1 min-w-[300px] min-h-[200px]">
                        <CardHeader>
                            <CardTitle>{cart.supplier.name}</CardTitle>
                            <CardDescription></CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col flex-grow justify-between">
                            {cart.productsOnCart.map(p => (
                                <div className="text-xs" key={p.product.id}>
                                    <span>{p.quantity} x {p.price} - {p.product.name}</span>
                                </div>
                            ))}
                            <span>{formatToBRL(cart.total)}</span>
                            <Button asChild variant="link">
                                <Link href={`/adm/purchase/${cart.id}`}>Ver mais</Link>
                            </Button>
                        </CardContent>
                        <CardFooter className="text-xs text-muted-foreground">
                            <span>{formatDistanceToNow(cart.createdAt, { locale: ptBR })}</span>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </section>
    )
}

export { ViewCarts }