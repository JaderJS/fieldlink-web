'use client'

import { UpsertService } from "@/components/services/upsert.services"
import { QUERY_KEY } from "@/core/keys"
import { getService, getServices } from "@/functions/services"
import { useQuery } from "@tanstack/react-query"

export default function Page({ params }: { params: { id: number } }) {
    const { data, isFetched } = useQuery({
        queryKey: [QUERY_KEY.adm.getServices, params.id],
        queryFn: getService,
        select: (data) => data.service,
        enabled: !!params.id
    })

    return (
        <div className="p-6">
            {!!data && <UpsertService service={data} />}
        </div>
    )
}