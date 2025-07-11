'use client'

import { KEYS } from "@/core/keys"
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query"
import { getCarts, upsertCart } from "../services/crud"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Button } from "@/components/ui/button"
import { DEFAULT_NEW_CART } from "../constants/new.cart"
import Link from "next/link"

export const ViewCarts = () => {

    const queryClient = useQueryClient()
    const { data } = useSuspenseQuery({
        queryKey: KEYS.cart.getAll(),
        queryFn: getCarts,
        select: data => data.carts
    })

    const { mutate: upsertCartFn } = useMutation({
        mutationFn: upsertCart,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: KEYS.cart.getAll() })
        }
    })

    const handleCart = () => {
        upsertCartFn(DEFAULT_NEW_CART)
    }

    return (
        <>
            <Button onClick={handleCart}>Nova compra</Button>
            {data.map((card) => (
                <Link href={`/cart/${card.id}`} key={card.id}>
                    <Card className="hover:scale-101 transition-all">
                        <CardHeader></CardHeader>
                        <CardContent></CardContent>
                        <CardFooter>
                            <span>{formatDistanceToNow(card.createdAt, { locale: ptBR })}</span>
                        </CardFooter>
                    </Card>
                </Link>
            ))}
        </>
    )
}