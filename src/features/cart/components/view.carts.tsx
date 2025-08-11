'use client'

import { KEYS } from "@/core/keys"
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query"
import { deleteCart, getCarts, upsertCart } from "../services/crud"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDistanceToNow, isFuture, isPast } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Button } from "@/components/ui/button"
import { DEFAULT_NEW_CART } from "../constants/new.cart"
import Link from "next/link"
import { AvatarStack } from "@/components/ui/kibo-ui/avatar-stack"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatToBRL } from "@/functions/utils"
import { Check, Trash } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/providers/auth"

export const ViewCarts = () => {

    const { user, hasPermission } = useAuth()
    const queryClient = useQueryClient()
    
    const { data } = useQuery({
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

    const { mutate: deleteCartFn } = useMutation({
        mutationFn: deleteCart,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: KEYS.cart.getAll() })
        }
    })

    const handleCart = () => {
        upsertCartFn(DEFAULT_NEW_CART)
    }

    const authorizedDeleteCart = !!user && hasPermission(user, 'cart', 'delete')

    return (
        <section className="flex flex-col gap-2">
            <Button onClick={handleCart} className="w-full">Nova compra</Button>
            <div className="grid  grid-cols-1 lg:grid-cols-2 gap-1">
                {data?.map((cart) => (
                    <Card key={cart.id} className="transition-all h-full">
                        <CardHeader className="flex flex-col relative">
                            <CardTitle></CardTitle>
                            <CardDescription>{formatToBRL(cart.total)}</CardDescription>
                            <span>{cart.supplier.name}</span>
                            <Button
                                disabled={!authorizedDeleteCart}
                                variant={"ghost"}
                                className="absolute top-1 right-1 text-muted-foreground"
                                size={"icon"}
                                onClick={() => deleteCartFn(cart.id)}
                            >
                                <Trash />
                            </Button>
                        </CardHeader>
                        <CardContent className="flex flex-col">
                            <div className="flex gap-x-6">
                                <AvatarStack>
                                    {cart.productsOnCart.slice(0, 5).map((productOnCart) => (
                                        <Avatar>
                                            <AvatarImage src={productOnCart.product.pictureUrl} />
                                            <AvatarFallback>{productOnCart.product.name}</AvatarFallback>
                                        </Avatar>
                                    ))}
                                </AvatarStack>
                                <div>
                                    {cart.transactions.map(({ id, title, value, billed, fromAt }, index) => (
                                        <Link href={`/transaction/${id}`} key={id}>
                                            <p
                                                key={id}
                                                className={cn("flex gap-0.5 text-xs", billed && 'text-emerald-700')}
                                            >
                                                {billed && <Check className="mx-1 inline-flex w-4 h-4" />}
                                                {index + 1} x
                                                <span>{formatToBRL(value)}</span>
                                                {!billed && <span className={cn(isPast(fromAt) && "text-red-600")}> {isPast(fromAt) ? "há" : "em"} {formatDistanceToNow(fromAt, { locale: ptBR })}</span>}
                                            </p>
                                        </Link>

                                    ))}
                                </div>
                            </div>
                            <Link href={`/cart/${cart.id}`} key={cart.id}>
                                <Button className="w-full" variant={"ghost"}>
                                    Ver mais
                                </Button>
                            </Link>

                        </CardContent>
                        <CardFooter className="flex justify-between gap-x-1">
                            {user?.role === 'ROOT' && <span className="text-muted-foreground text-xs">#{cart.id}</span>}
                            <span className="text-muted-foreground text-xs">{formatDistanceToNow(cart.createdAt, { locale: ptBR })}</span>
                        </CardFooter>
                    </Card>
                ))}
            </div>

        </section>
    )
}