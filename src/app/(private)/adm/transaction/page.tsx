import { KEYS } from "@/core/keys"
import { dehydrate, HydrationBoundary, useQuery } from "@tanstack/react-query"
import { ViewTransactions } from "@/features/adm/components/transactions/view.transactions"
import { getQueryClient } from "@/core/ssr"
import { getTransactions } from "@/features/adm/services/transaction.crud"
import { getCompanies } from "@/features/adm/services/company.crud"
import { getPeriods } from "@/features/adm/services/period.crud"

export default async function PageViewTransaction() {

    const queryClient = getQueryClient()
    await Promise.all([
        queryClient.prefetchQuery({
            queryKey: KEYS.transaction.getAll(),
            queryFn: getTransactions
        }),
        queryClient.prefetchQuery({
            queryKey: KEYS.period.getAll(),
            queryFn: getPeriods
        }),
        queryClient.prefetchQuery({
            queryKey: KEYS.company.getAll(),
            queryFn: getCompanies
        })
    ])

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
            <div className="p-4">
                <ViewTransactions />
            </div>
        </HydrationBoundary>
    )

}