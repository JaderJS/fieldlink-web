'use client';
import { use } from "react";

import { UpsertService } from "@/components/service/upsert.service"
import { QUERY_KEY } from "@/core/keys"
import { getService } from "@/features/transaction/routes/services"
import { useQuery, useSuspenseQuery } from "@tanstack/react-query"

export default function Page(props: { params: Promise<{ id: number }> }) {
    const params = use(props.params);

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