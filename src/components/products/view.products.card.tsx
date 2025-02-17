'use client'

import { QUERY_KEY } from "@/core/keys"
import { getProducts } from "@/functions/productsv2"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card"
import { formatDistanceToNow } from "date-fns"
import Image from "next/image"
import { Button } from "../ui/button"
import { UpsertProduct } from "./upsert.product"
import { Edit, Plus } from "lucide-react"
import { Separator } from "../ui/separator"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "../ui/badge"
import { ptBR } from "date-fns/locale"
import { formatToBRL } from "../utils"

const ViewProductsCards = () => {

    const { data } = useQuery({ queryKey: [QUERY_KEY.adm.getProducts], queryFn: getProducts, })
    const [showEdit, setShowEdit] = useState<number>()

    return (
        <main className="p-6 flex flex-col">
            <div className=" p-12">

                <UpsertProduct />
            </div>
            {data?.categories.map(({ products, ...category }) => (
                <div key={category.id} >
                    <h3>{category.name}</h3>
                    <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3 p-6">
                        {products.map((product) => (
                            <Card key={product.id}>
                                <CardHeader>
                                    <CardTitle className="flex justify-between items-center">
                                        {product.name}
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            onClick={() => setShowEdit((prev) => prev === product.id ? undefined : product.id)}>
                                            <Edit />
                                        </Button>
                                    </CardTitle>
                                    <CardDescription className={cn(!product.description && 'opacity-0')}>{product.description || "."}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-y-3">
                                    {showEdit === product.id ? <UpsertProduct product={product} onSubmit={() => setShowEdit(undefined)} /> : <>
                                        {product.category.tags.map((tag) => (
                                            <Badge className="w-fit" key={tag}>{tag}</Badge>
                                        ))}
                                        <Image src={product.pictureUrl} height={100} width={100} alt="Foto produto" />
                                        <span>{formatToBRL(product.price)}</span>
                                        <p>Unidades: <span className="font-bold">{product.stock}</span></p>
                                    </>}

                                </CardContent>
                                <CardFooter className="flex justify-between text-sm text-muted-foreground">
                                    <span>{formatDistanceToNow(product.updatedAt, { locale: ptBR })}</span>
                                    <span>{product.id}</span>
                                </CardFooter>
                            </Card>
                        ))}
                        <Card className="flex flex-col justify-center items-center p-3">
                            <Button size="icon" variant="ghost" onClick={() => setShowEdit((prev) => prev === -1 ? undefined : -1)}>
                                <Plus />
                            </Button>
                            {showEdit === -1 && <UpsertProduct onSubmit={() => setShowEdit(undefined)} />}
                        </Card>
                    </section>
                    <Separator />
                </div>

            ))
            }

        </main >
    )
}

export { ViewProductsCards }