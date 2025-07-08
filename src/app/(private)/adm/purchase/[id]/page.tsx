'use client';
import { use } from "react";

import { UpsertCart } from "@/components/cart/upsert.cart"
import { QUERY_KEY } from "@/core/keys"
import { getPurchase, getPurchases } from "@/functions/productsv2"
import { useQuery } from "@tanstack/react-query"

export default function Page(props: { params: Promise<{ id: number }> }) {
    const params = use(props.params);

    const { data } = useQuery({
        queryKey: [QUERY_KEY.adm.getCarts, params.id],
        queryFn: getPurchase,
        select: data => data.cart
    })

    return (
        <>
            {!!data && <UpsertCart cart={data} />}
        </>
    )
}