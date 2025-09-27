import { UpsertDoc } from "@/features/doc/components/upsert.doc"

export default async function Page({ params }: { params: Promise<{ cuid: string }> }) {

    const cuid = (await params).cuid

    return (
        <main className="p-2">
            <UpsertDoc doc={{ cuid }} />
        </main>
    )
}