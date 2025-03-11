'use client'

import { UpsertService } from "@/components/service/upsert.service"
import { QUERY_KEY } from "@/core/keys"
import { getService } from "@/functions/services"
import { useQuery, useSuspenseQuery } from "@tanstack/react-query"

export default function Page({ params }: { params: { id: number } }) {

    const { data } = useQuery({
        queryKey: [QUERY_KEY.adm.getServices, params.id],
        queryFn: getService,
        select: data => data.service
    })

    return (
        <>
            {!!data && <UpsertService service={data} />}
        </>
    )
}