'use client'

import { QUERY_KEY } from "@/core/keys"
import { getTransactions } from "@/functions/transactions"
import { useQuery } from "@tanstack/react-query"
import { ViewTransactions } from "./view.transactions"

const ViewCompany = () => {

    const { data } = useQuery({ queryKey: [QUERY_KEY.adm.getTransactions], queryFn: () => getTransactions("675ca26f5e2680f58728c47c"), initialData: { company: { transactions: [] } } })

    return (
        <>
            {data.company.transactions.length !== 0 && <ViewTransactions transactions={data.company.transactions} />}
        </>
    )
}

export { ViewCompany }