'use client'
import { ViewProducts, ViewProductsWithSelect } from "@/components/products/view.products"
import { QUERY_KEY } from "@/core/keys"
import { getProducts } from "@/functions/productsv2"
import { useQuery } from "@tanstack/react-query"


export default function Products() {

    const { data } = useQuery({
        queryKey: [QUERY_KEY.adm.getProducts],
        queryFn: getProducts,
        select: data => data?.products.map((p, index) => ({ ...p, quantity: index < 4 ? 10 : 0, price: 10 })),
    })

    if (!data) {
        return null
    }

    return (
        <main className="flex-1 flex flex-col gap-y-6 p-6">
            <ViewProductsWithSelect onSelect={console.log} products={data} />
        </main>
    )
}