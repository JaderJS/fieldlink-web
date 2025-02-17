'use client'
import { UpsertTransactions } from "@/components/transactions/upsert.transactions"
import { QUERY_KEY } from "@/core/keys"
import { getTransaction, Transaction, updateTransaction } from "@/functions/transactionsv2"
import { QueryErrorResetBoundary, useMutation, useQuery, useSuspenseQuery } from "@tanstack/react-query"
import { Suspense } from "react"

export default function Page({ params }: { params: { id: number } }) {

    const { data, isFetched } = useQuery({
        queryKey: [QUERY_KEY.adm.getTransactions, { id: params.id }],
        queryFn: getTransaction,
        select: (data) => data.transaction
    })

    return (
        <main className="flex p-12">
            {isFetched && !!data && <UpsertTransactions transaction={data} />}
        </main>
    )
}