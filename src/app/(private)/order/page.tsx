import { ViewOrders } from "@/features/order/components/view.order"
import { getOrders } from "@/features/order/services/crud"

export default async function ViewOrder() {

    const data = await getOrders()

    return (
        <>
            <ViewOrders orders={data.orders} />
        </>
    )
}