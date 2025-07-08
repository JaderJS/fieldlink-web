'use client'
import { useForm, UseFormReturn } from "react-hook-form"
import { upsertProductSchema, UpsertProductSchema } from "../schema/schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { FormField } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { upsertProduct } from "../services/crud"
import { KEYS } from "@/core/keys"

interface UpsertProductProps {
    product?: Product

}

export const UpsertProduct = ({ product }: UpsertProductProps) => {
    const queryClient = useQueryClient()
    const { data, mutateAsync } = useMutation({
        mutationFn: upsertProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: KEYS.product.getAll() })
        }
    })

    const form = useForm<UpsertProductSchema>({
        resolver: zodResolver(upsertProductSchema),
        defaultValues: { cost: 0, name: "", price: 0 }
    })

    const submit = (data: UpsertProductSchema) => {
        mutateAsync(data).then((res) => {
            form.setValue("id", res.product.id)
        })
    }


    return (
        <>
            <span className="text-muted text-xs">{data?.product.id}</span>
            <FormUpsertProduct
                form={form}
                onAutoSave={(data) => { submit(data) }}
            />
        </>
    )
}

const FormUpsertProduct = ({ form, onAutoSave }: { form: UseFormReturn<UpsertProductSchema>, onAutoSave: (data: UpsertProductSchema) => void }) => {
    return (
        <>
            <Label>Nome</Label>
            <FormField
                name="name"
                control={form.control}
                render={({ field }) => (
                    <Input
                        {...field}
                        type="text"
                        placeholder="Product Name"
                        onBlur={() => form.handleSubmit(onAutoSave)()}
                    />
                )}
            />
            <Label>Preço de venda</Label>
            <FormField
                name="price"
                control={form.control}
                render={({ field }) => (
                    <Input
                        {...field}
                        type="number"
                        onBlur={() => form.handleSubmit(onAutoSave)()}
                    />
                )}
            />
            <Label>Preço de custo</Label>
            <FormField
                name="cost"
                control={form.control}
                render={({ field }) => (
                    <Input
                        {...field}
                        type="number"
                        onBlur={() => form.handleSubmit(onAutoSave)()}
                    />
                )}
            />
        </>
    )
}