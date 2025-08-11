import { KEYS, QUERY_KEY } from "@/core/keys"
import { getQueryClient } from "@/core/ssr"
import { UpsertTransactions } from "@/features/adm/components/transactions/upsert.transactions"
import { getBanks } from "@/features/adm/services/bank.crud"
import { getCompanies } from "@/features/adm/services/company.crud"
import { getTransactionById } from "@/features/adm/services/transaction.crud"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { use } from "react"

export default async function Page({ params }: { params: Promise<{ id: number }> }) {
    const id = Number((await params).id)

    const queryClient = getQueryClient()

    await Promise.all([
        queryClient.prefetchQuery({
            queryKey: KEYS.transaction.getById(id),
            queryFn: getTransactionById
        }),
        queryClient.prefetchQuery({
            queryKey: KEYS.bank.getAll(),
            queryFn: getBanks
        }),
        queryClient.prefetchQuery({
            queryKey: KEYS.company.getAll(),
            queryFn: getCompanies
        }),
    ])

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <UpsertTransactions transaction={{ id }} />
        </HydrationBoundary>
    )
}