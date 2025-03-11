'use client'

import { QUERY_KEY } from "@/core/keys"
import { Cart, deletePurchase, getPurchases, Products } from "@/functions/productsv2"
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { formatToBRL } from "../utils"
import { Product } from "@/functions/products"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip"
import { MoreVertical, Trash } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { ReactNode } from "react"
import { useAuth } from "@/providers/auth"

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
                            <CardTitle className="flex justify-between items-center">
                                <span>{cart.supplier.name}</span>
                                <MoreActions cart={cart} >
                                    <Button variant="ghost" size="icon">
                                        <MoreVertical />
                                    </Button>
                                </MoreActions>
                            </CardTitle>
                            <CardDescription></CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col flex-grow justify-between">
                            <ViewProductsOverlay productsOnCart={cart.productsOnCart} />
                            <span className="font-bold text-yellow-500">{formatToBRL(cart.total)}</span>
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

const MoreActions = ({ children, cart }: { children: ReactNode, cart: Cart }) => {

    const { hasPermission, user } = useAuth()
    const queryClient = useQueryClient()


    const { mutateAsync: deleteCartFn } = useMutation({
        mutationFn: deletePurchase,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getCarts] })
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
                        onClick={() => deleteCartFn(cart.id)}
                        disabled={!hasPermission(user, "stations", "view",)}
                    >
                        <Trash />Remover
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    )
}

const ViewProductsOverlay = ({ productsOnCart }: { productsOnCart: { product: Products, price: number, quantity: number }[] }) => {
    return (
        <div className="relative flex items-center h-32">
            {productsOnCart.filter((_, index) => index <= 4).map(({ quantity, price, product: { id, pictureUrl, name } }, index) => (
                <div
                    key={index}
                    style={{ left: `${index * 35}px` }}
                    className={cn(`absolute z-[${productsOnCart.length - index}]`)}
                >
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Link href={`/adm/stock#${id}`}>
                                    <Avatar className=" hover:scale-110 border bg-white">
                                        <AvatarFallback>{name}</AvatarFallback>
                                        <AvatarImage src={pictureUrl} />
                                    </Avatar>
                                </Link>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{name}</p>
                                <p>{quantity} x {name} [{formatToBRL(price)}]: <span className="font-semibold">{formatToBRL(quantity * price)}</span></p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            ))}
            {productsOnCart.length > 4 && <span className="ml-[190px] text-xs text-muted-foreground">mais</span>}
        </div>
    )
}

export { ViewCarts }