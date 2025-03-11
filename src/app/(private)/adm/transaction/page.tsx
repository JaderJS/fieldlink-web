'use client'
import { UpsertTransactions } from "@/components/transactions/upsert.transactions"
import { ViewTransactions } from "@/components/transactions/view.transactions"
import { QUERY_KEY } from "@/core/keys"
import { getTransactions } from "@/functions/transactions"
import { useQuery } from "@tanstack/react-query"

export default function Page() {

    // const { data } = useQuery({ queryKey: [QUERY_KEY.adm.getTransactions], queryFn: getTransactions })

    return (
        <div className="p-6">
            <ViewTransactions />
            {/* {!!data && <ViewTransactions transactions={data?.transactions} />} */}
        </div>
    )
}