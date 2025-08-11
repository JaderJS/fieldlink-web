'use client'

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { getBgColorByWord } from "@/components/utils"
import { cn } from "@/lib/utils"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import Image from "next/image"
import Link from "next/link"
import { getProductById, getProducts, upsertProduct } from "../services/crud"
import { DEFAULT_NEW_PRODUCT } from "../constants/new.product"
import { KEYS } from "@/core/keys"

export const ViewCardProducts = () => {

    const queryClient = useQueryClient()

    const { data: products } = useQuery({
        queryKey: KEYS.product.getAll(),
        queryFn: getProducts,
        select: data => data.products
    })

    const { mutateAsync: upsertProductFn } = useMutation({
        mutationFn: upsertProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: KEYS.product.getAll() })
        }
    })

    const calcPriceVariation = (product: Product) => {
        const sortedHistory = [...product.histories].sort((a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )
        const oldestPrice = sortedHistory[0].price
        const latestPrice = product.price
        return ((latestPrice - oldestPrice) / (oldestPrice)) * 100
    }

    return (
        <>
            <section className="pb-2">
                <Button
                    className="w-full"
                    onClick={() => upsertProductFn(DEFAULT_NEW_PRODUCT)}
                >
                    Novo produto
                </Button>
            </section>
            <section className="grid grid-cols-3 lg:grid-cols-6 gap-4">
                {products?.map((product) => (
                    <Link key={product.id} href={`/product/${product.id}`} >
                        <Card className="hover:scale-101 transition-all h-full flex flex-col">
                            <CardHeader>
                                <CardTitle className="line-clamp-2">{product.name}</CardTitle>
                                <CardDescription className="line-clamp-1">{product.name}</CardDescription>
                                <div className="flex gap-1">
                                    {product.categories?.slice(0, 2)?.map(({ name, id }) => (
                                        <Badge key={id} className={cn("text-xs truncate", getBgColorByWord(name))}>
                                            {name}
                                        </Badge>
                                    ))}
                                </div>
                            </CardHeader>
                            <CardContent className="relative aspect-square p-2 flex-1">
                                {product.pictureUrl && (
                                    <Image
                                        alt={product.name}
                                        src={product.pictureUrl}
                                        fill
                                        className="object-contain p-2"
                                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                    />
                                )}
                            </CardContent>
                            <CardFooter className="p-4 pt-2 flex flex-col gap-2">
                                <div className="flex justify-between items-center w-full">
                                    <span className="text-sm font-bold text-green-600">
                                        {new Intl.NumberFormat('pt-BR', {
                                            style: 'currency',
                                            currency: 'BRL'
                                        }).format(product.price)}
                                    </span>
                                    <span className="text-xs text-muted-foreground line-through">
                                        {new Intl.NumberFormat('pt-BR', {
                                            style: 'currency',
                                            currency: 'BRL'
                                        }).format(product.cost)}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center w-full">
                                    <span className={`text-xs ${product.stock > 0 ? 'text-blue-600' : 'text-red-600'}`}>
                                        {product.stock > 0 ? `${product.stock} em estoque` : 'Esgotado'}
                                    </span>
                                </div>

                                <span className="text-xs text-muted-foreground truncate">
                                    {`Unidade: ${product.stock}`}
                                </span>
                            </CardFooter>
                        </Card>
                    </Link>
                ))}
            </section>
        </>
    )
}