
import { UpsertDaily } from "@/components/daily/upsert.daily"
import { QUERY_KEY } from "@/core/keys"
import { getMyDailies, getMyDaily } from "@/functions/user"
import { useQuery, useSuspenseQuery } from "@tanstack/react-query"

export default async function Page(props: { params: Promise<{ id: number }> }) {
    const params = await props.params;

    const data = await getMyDaily(params.id)

    return (
        <>
            <UpsertDaily daily={data.myDaily} />
        </>
    )
}