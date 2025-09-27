'use client'

import { KEYS } from "@/core/keys"
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query"
import { deleteCart, getCarts, upsertCart } from "../services/crud"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { formatDistanceToNow, isFuture, isPast } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Button } from "@/components/ui/button"
import { defaultNewCart } from "../constants/new.cart"
import Link from "next/link"
import { AvatarStack } from "@/components/ui/kibo-ui/avatar-stack"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { formatToBRL } from "@/functions/utils"
import { Check, Trash } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/providers/auth"
import { getBanks } from "@/features/adm/services/bank.crud"
import { getPeriods } from "@/features/adm/services/period.crud"

import { CardsProvider, ContainerCards, GroupBodyCards, GroupHeaderCards, HeaderContainer } from "@/features/card"
import { useUpsertCart } from "../hooks/use.upsert.cart"
import { useCarts } from "../hooks/use.carts"
import { useBanks } from "@/features/bank/hooks/useBanks"
import { usePeriods } from "@/features/period/hooks/usePeriods"

export const ViewCarts = () => {

    const { user, hasPermission } = useAuth()

    const { data: carts } = useCarts()
    const { mutate: upsertCartFn } = useUpsertCart()

    const handleNewCart = () => {
        upsertCartFn({ ...defaultNewCart() })
    }

    const authorizedDeleteCart = !!user && hasPermission(user, 'cart', 'delete')

    type CardType = NonNullable<typeof carts>[number]

    if (carts?.length === 0) {
        return (
            <div className="flex-1 h-full flex flex-col justify-center items-center">
                <p>Ainda não existe nenhuma compra... Deseja criar uma compra?</p>
                <Button onClick={handleNewCart} variant="link">Criar nova compra</Button>
            </div>
        )
    }

    return (
        <>
            {carts?.length && <CardsProvider
                initialCards={carts}
            >
                <HeaderContainer>
                    <Button onClick={handleNewCart}>Nova compra</Button>
                </HeaderContainer>
                <ContainerCards<CardType>
                    className="grid"
                >
                    {([group, cards]) => (
                        <div key={group}>
                            <GroupHeaderCards groupKey={group} itemCount={cards.length} showToggleButton>{group}</GroupHeaderCards>
                            <div className="grid grid-cols-3 gap-2">
                                {cards.map((card) => (
                                    <GroupBodyCards
                                        key={card.id}
                                        groupKey={group}
                                        className="h-full"
                                    >
                                        <Card className="h-full">
                                            <CardHeader>
                                                <CardTitle>{card.title}</CardTitle>
                                            </CardHeader>
                                            <CardContent className="flex flex-col justify-around">
                                                <AvatarStack>
                                                    {card.productsOnCart.slice(0, 5).map((productOnCart) => (
                                                        <Avatar>
                                                            <AvatarImage src={productOnCart.product.pictureUrl} />
                                                            <AvatarFallback>{productOnCart.product.name}</AvatarFallback>
                                                        </Avatar>
                                                    ))}
                                                </AvatarStack>
                                                <div>
                                                    {card.transaction.installments.map(({ id, value, billed, dueAt }, index) => (
                                                        <Button key={id} variant={"ghost"} className="w-full" asChild>
                                                            <Link href={`/installments/${id}`}>
                                                                <p
                                                                    key={id}
                                                                    className={cn("flex gap-0.5 text-xs", billed && 'text-emerald-700')}
                                                                >
                                                                    {billed && <Check className="mx-1 inline-flex w-4 h-4" />}
                                                                    {index + 1} x
                                                                    <span>{formatToBRL(value)}</span>
                                                                    {!billed && <span className={cn(isPast(dueAt) && "text-red-600")}> {isPast(dueAt) ? "há" : "em"} {formatDistanceToNow(dueAt, { locale: ptBR })}</span>}
                                                                </p>
                                                            </Link>
                                                        </Button>


                                                    ))}
                                                </div>
                                                <Button className="w-full" variant={"ghost"} asChild>
                                                    <Link href={`/cart/${card.id}`} key={card.id}>
                                                        Ver mais
                                                    </Link>
                                                </Button>
                                            </CardContent>
                                            <CardFooter className="flex justify-between gap-x-1">
                                                {user?.role === 'ROOT' && <span className="text-muted-foreground text-xs">#{card.id}</span>}
                                                <span className="text-muted-foreground text-xs">{formatDistanceToNow(card.createdAt, { locale: ptBR })}</span>
                                            </CardFooter>
                                        </Card>
                                    </GroupBodyCards>
                                ))}
                            </div>
                        </div>
                    )}
                </ContainerCards>
            </CardsProvider>}
        </>
    )

}