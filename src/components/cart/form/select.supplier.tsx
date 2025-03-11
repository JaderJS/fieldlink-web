'use client'

import { UseFormReturn } from "react-hook-form"
import { SelectCreatable } from "@/components/global/select.create"
import { useQuery } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"
import { getClients } from "@/functions/clients"
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { UpsertBaseCartProps } from "../upsert.cart"
import { getSuppliers } from "@/functions/productsv2"

const FormSelectSupplier = ({ form }: UpsertBaseCartProps) => {

    const { data: clients } = useQuery({
        queryKey: [QUERY_KEY.adm.getSuppliers],
        queryFn: getSuppliers,
        select: data => data.suppliers,
    })

    if (!clients || !Array.isArray(clients)) {
        return null
    }

    return (
        <>
            <FormField
                name="supplierId"
                control={form.control}
                defaultValue={0}
                render={({ field }) => (
                    <FormItem className="min-w-[250px]">
                        <FormControl>
                            <SelectCreatable
                                placeholder="Selecione o fornecedor"
                                defaultValue={field.value !== 0 ? [`${field.value}`] : undefined}
                                options={clients.map(({ id, name }) => ({ value: `${id}`, label: name }))}
                                onValueChange={(values) => field.onChange(values[0])}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </>
    )
}

export { FormSelectSupplier }