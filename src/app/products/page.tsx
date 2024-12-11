
import { ViewProducts } from "@/components/products/view.products";
import { QUERY_KEY } from "@/core/keys";
import { useQuery } from "@tanstack/react-query";

export default function Products() {

    return (
        <main className="flex-1 flex flex-col gap-y-6">
            <header ></header>
            <ViewProducts className="p-6"/>
        </main>
    )
}