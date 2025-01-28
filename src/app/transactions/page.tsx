'use client'
import { UpsertTransactions } from "@/components/transactions/upsert.transactions"
import { ViewTransactions } from "@/components/transactions/view.transactions"
import { QUERY_KEY } from "@/core/keys"
import { getTransactions } from "@/functions/transactionsv2"
import { useQuery } from "@tanstack/react-query"

export default function Page() {
    const { data } = useQuery({ queryKey: [QUERY_KEY.adm.getTransactions], queryFn: getTransactions })

    return (
        <>
            {/* <UpsertTransactions /> */}
            {!!data && <ViewTransactions transactions={data?.transactions} />}
        </>
    )
}