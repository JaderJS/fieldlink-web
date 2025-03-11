
import { UpsertDaily } from "@/components/daily/upsert.daily"
import { QUERY_KEY } from "@/core/keys"
import { getMyDailies, getMyDaily } from "@/functions/user"
import { useQuery, useSuspenseQuery } from "@tanstack/react-query"

export default async function Page({ params }: { params: { id: number } }) {

    const data = await getMyDaily(params.id)

    return (
        <>
            <UpsertDaily daily={data.myDaily} />
        </>
    )
}