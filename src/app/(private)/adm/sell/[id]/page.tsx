import { ViewSell } from "@/components/sell/view.sells";

export default async function Page(props: { params: Promise<{ id: number }> }) {
    const params = await props.params;

    return (
        <>
            <ViewSell id={params.id} />
        </>
    )
}