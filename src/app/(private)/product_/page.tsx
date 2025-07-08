import { ViewProducts } from "@/features/product/components/view.products";
import { getProducts } from "@/features/product/services/crud";

export default async function Page() {

    const data = await getProducts()

    return (
        <>
            <ViewProducts products={data.products} />
        </>
    )
}