'use client'

import { useFieldArray } from "react-hook-form"
import { UpsertServiceBaseProps } from "../upsert.service"
import { Button } from "@/components/ui/button"
import { Product, ViewProductsWithSelect } from "@/components/products/view.products"
import { useQuery } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"
import { getProducts } from "@/functions/productsv2"
import { Blocks } from "lucide-react"
import { useTouch } from "@/providers/touch"

const FormProducts = ({ form, index }: UpsertServiceBaseProps & { index: number }) => {

    const { unlocked } = useTouch()
    const { fields, append, remove, replace } = useFieldArray({ control: form.control, name: `works.${index}.order.productsOnOrder`, keyName: 'cuid' })

    const { data, isFetched } = useQuery({
        queryKey: [QUERY_KEY.adm.getProducts],
        queryFn: getProducts,
        select: (data) => {
            return data.products.map((product) => ({
                ...product,
                quantity: (fields.find(({ id }) => id === product.id)?.quantity || 0) * -1,
                price: fields.find(({ id }) => id === product.id)?.price || product.saleValue,
            }))
        }
    })
    // const touch = Object.entries(form.formState.touchedFields).length !== 0

    const handleSelect = (data: Product[]) => {
        if (unlocked) return

        const filtered = data.map(({ price, quantity, id }) => ({ id, price, quantity }))
        replace(filtered)
    }

    return (
        <>
            {isFetched && <ViewProductsWithSelect onSelect={handleSelect} products={data} />}
        </>
    )
}

export { FormProducts }