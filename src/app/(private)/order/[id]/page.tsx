import { UpsertOrder } from "@/features/order/components/upsert.order";
import { getOrderById } from "@/features/order/services/crud";

export default async function UpsertOrderPage({ params }: { params: Promise<{ id: string }> }) {
    const id = (await params).id
    const data = await getOrderById(Number(id))

    return (
        <>
            <UpsertOrder order={data.order} />
        </>
    )
}