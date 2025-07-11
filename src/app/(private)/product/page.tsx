import { ViewProducts } from "@/features/product/components/view.products";
import { getProducts } from "@/features/product/services/crud";

export default async function Page() {

    const data = await getProducts()

    return (
        <div className="p-2">
            <ViewProducts products={data.products} />
        </div>
    )
}