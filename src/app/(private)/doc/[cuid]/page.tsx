import { UpsertDoc } from "@/features/doc/components/upsert.doc"
import { getDocByCuid } from "@/features/doc/services/crud"

export default async function Page({ params }: { params: Promise<{ cuid: string }> }) {

    const cuid = (await params).cuid
    const doc = await getDocByCuid(cuid)

    return (
        <main className="p-2">
            <UpsertDoc doc={doc} />
        </main>
    )
}