'use client'

import { ViewStations } from "@/components/station/view.stations"
import { QUERY_KEY } from "@/core/keys"
import { getStations } from "@/functions/stations"
import { useQuery } from "@tanstack/react-query"

export default function Properties() {
    const { data } = useQuery({
        queryKey: [QUERY_KEY.getProperties],
        queryFn: getStations,
        select: data => data.stations
    })

    return (
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
            <ViewStations stations={data} />
        </div>
    )
}