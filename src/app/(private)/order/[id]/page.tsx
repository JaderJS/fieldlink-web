import { KEYS } from "@/core/keys";
import { getQueryClient } from "@/core/ssr";
import { UpsertOrder } from "@/features/order/components/upsert.order";
import { getOrderById } from "@/features/order/services/crud";
import { getProducts } from "@/features/product/services/crud";
import { getClients } from "@/functions/clients";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

export default async function UpsertOrderPage({ params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id

    const queryClient = getQueryClient()

    await queryClient.prefetchQuery({
        queryKey: KEYS.order.getById(Number(id)),
        queryFn: () => getOrderById(Number(id))
    })

    await queryClient.prefetchQuery({
        queryKey: KEYS.client.getAll(),
        queryFn: getClients,
    })

     await queryClient.prefetchQuery({
        queryKey: KEYS.product.getAll(),
        queryFn: getProducts,
    })

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <UpsertOrder id={Number(id)} />
        </HydrationBoundary>
    )
}