'use client'

import { ViewDailies } from "@/components/daily/view.dailies";
import { QUERY_KEY } from "@/core/keys";
import { Daily, getMyDailies } from "@/functions/user";
import { useQuery } from "@tanstack/react-query";


export default function Page() {

    const { data } = useQuery({
        queryKey: [QUERY_KEY.user.getMyDailies],
        queryFn: getMyDailies,
        select: data => data.myDailies,
        initialData: { myDailies: [] }
    })

    return (
        <>
            <ViewDailies myDailies={data} />
        </>
    )
}