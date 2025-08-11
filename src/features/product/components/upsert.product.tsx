'use client'

import { useForm, UseFormReturn } from "react-hook-form"
import { upsertProductSchema, UpsertProductSchema } from "../schema/schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getProductById, getProducts, upsertProduct } from "../services/crud"
import { KEYS } from "@/core/keys"
import { PreviewAndImageUploader } from "@/components/global/preview.uploader.image"
import { getCategories } from "../services/category.crud"
import MultipleSelector from "@/components/ui/multiselect"
import { DEFAULT_NEW_PRODUCT } from "../constants/new.product"

interface UpsertProductProps {
    product?: Product
}

export const UpsertProduct = ({ product }: UpsertProductProps) => {
    const queryClient = useQueryClient()

    const { data } = useQuery({
        queryKey: KEYS.product.getById(product?.id ?? 0),
        queryFn: () => getProductById(product?.id ?? 0),
        select: data => data.product,
        initialData: { product }
    })

    const { mutateAsync } = useMutation({
        mutationFn: upsertProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: KEYS.product.getAll() })
        }
    })

    const form = useForm<UpsertProductSchema>({
        resolver: zodResolver(upsertProductSchema),
        defaultValues: !!data ? {
            ...data,
            categoriesIds: data.categories.map(c => (c.id))
        } : DEFAULT_NEW_PRODUCT
    })

    const submit = (data: UpsertProductSchema) => {
        mutateAsync(data).then((res) => {
            form.setValue("id", res.product.id)
        })
    }


    return (
        <>
            <Form {...form}>
                <span className="text-muted text-xs">{data?.id}</span>
                <FormUpsertProduct
                    form={form}
                    onAutoSave={(data) => { submit(data) }}
                />
            </Form>
        </>
    )
}

const FormUpsertProduct = ({ form, onAutoSave }: { form: UseFormReturn<UpsertProductSchema>, onAutoSave: (data: UpsertProductSchema) => void }) => {

    const { data: categories } = useQuery({
        queryKey: KEYS.productCategories.getAll(),
        queryFn: getCategories,
        select: data => data.categories,
    })

    return (
        <section className="grid grid-cols-1">
            <FormField
                name="pictureUrl"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormControl>
                            <PreviewAndImageUploader
                                src={field.value}
                                onUpdate={(pathUrl) => {
                                    field.onChange(pathUrl)
                                    form.handleSubmit(onAutoSave)()
                                }} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                name="categoriesIds"
                control={form.control}
                render={({ field }) => (
                    <FormItem className="*:not-first:mt-2">
                        <FormControl>
                            <MultipleSelector
                                placeholder="Selecione uma ou mais categorias"
                                commandProps={{ label: "Selecione uma ou mais categorias" }}
                                value={categories?.filter(({ id }) => field.value?.includes(id)).map(({ id, name }) => ({ label: name, value: String(id) }))}
                                options={categories?.map(({ id, name }) => ({ label: name, value: String(id) }))}
                                emptyIndicator={<p className="text-center text-sm">Sem resultados</p>}
                                hidePlaceholderWhenSelected
                                onChange={(options) => {
                                    field.onChange(options.map(({ value }) => Number(value)))
                                    form.handleSubmit(onAutoSave)()
                                }}
                            />
                        </FormControl>
                    </FormItem>
                )}
            />

            <FormField
                name="name"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Nome para o produto</FormLabel>
                        <FormControl>
                            <Input
                                {...field}
                                type="text"
                                placeholder="Nome do produto"
                                onBlur={() => form.handleSubmit(onAutoSave)()}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="price"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Preço de venda</FormLabel>
                        <FormControl>
                            <Input
                                {...field}
                                type="number"
                                placeholder="R$ 00.00"
                                onBlur={() => form.handleSubmit(onAutoSave)()}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="cost"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Preço de custo</FormLabel>
                        <FormControl>
                            <Input
                                {...field}
                                type="number"
                                onBlur={() => form.handleSubmit(onAutoSave)()}
                            />
                        </FormControl>
                    </FormItem>
                )}
            />
        </section>
    )
}