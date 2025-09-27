import { KEYS } from "@/core/keys"
import { getQueryClient } from "@/core/ssr"
import { getBanks } from "@/features/adm/services/bank.crud"
import { getCompanies } from "@/features/company/services/company.crud"
import { getTransactionById } from "@/features/adm/services/transaction.crud"
import { dehydrate, HydrationBoundary } from "@tanstack/react-query"
import { use } from "react"
import { UpsertTransaction } from "@/features/transaction/components/upsert.transaction"
import { getPeriods } from "@/features/adm/services/period.crud"

export default async function Page({ params }: { params: Promise<{ id: number }> }) {
    const id = Number((await params).id)

    const queryClient = getQueryClient()

    await Promise.all([
        queryClient.prefetchQuery({
            queryKey: KEYS.transaction.getById(id),
            queryFn: getTransactionById
        }),
        queryClient.prefetchQuery({
            queryKey: KEYS.period.getAll(),
            queryFn: getPeriods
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
            <UpsertTransaction transaction={{ id }} />
        </HydrationBoundary>
    )
}