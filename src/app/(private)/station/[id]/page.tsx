import { ViewStation } from "@/components/station/view.station"
import { QUERY_KEY } from "@/core/keys"
import { getStation, getStations } from "@/functions/stations"
import { useQuery } from "@tanstack/react-query"

export default async function Page(props: { params: Promise<{ id: number }> }) {
    const params = await props.params;
    // const { data: station } = useQuery({
    //     queryKey: [QUERY_KEY.getStations],
    //     queryFn: () => getStation(params.id),
    //     select: data => data.station,
    // })

    const { station } = await getStation(params.id)

    return (
        <>
            <ViewStation station={station} />
        </>
    )
}