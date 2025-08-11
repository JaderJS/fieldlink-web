import { KEYS } from "@/core/keys";
import { getQueryClient } from "@/core/ssr";
import { getBanks } from "@/features/adm/services/bank.crud";
import { getPeriods } from "@/features/adm/services/period.crud";
import { getClients } from "@/features/client/service/crud";
import { UpsertOrder } from "@/features/order/components/upsert.order";
import { getOrderById } from "@/features/order/services/crud";
import { getProducts } from "@/features/product/services/crud";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

export default async function UpsertOrderPage({ params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id

    const queryClient = getQueryClient()
    await Promise.all([
        queryClient.prefetchQuery({
            queryKey: KEYS.order.getById(Number(id)),
            queryFn: () => getOrderById(Number(id))
        }),
        queryClient.prefetchQuery({
            queryKey: KEYS.client.getAll(),
            queryFn: getClients,
        }),
        queryClient.prefetchQuery({
            queryKey: KEYS.bank.getAll(),
            queryFn: getBanks,
        }),
        queryClient.prefetchQuery({
            queryKey: KEYS.period.getAll(),
            queryFn: getPeriods,
        }),
        queryClient.prefetchQuery({
            queryKey: KEYS.product.getAll(),
            queryFn: getProducts,
        })
    ])



    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <UpsertOrder id={Number(id)} />
        </HydrationBoundary>
    )
}