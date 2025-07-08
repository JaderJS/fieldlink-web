'use client'

import { KEYS } from "@/core/keys"
import { useMutation, useQuery } from "@tanstack/react-query"
import { getOrderById, upsertOrder } from "../services/crud"
import { Controller, FieldValues, useFieldArray, useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { upsertOrderSchema, UpsertOrderSchema } from "../schema/upsert.schema"
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Input as InputMoney } from "@/features/global/components/input"
import debounce from "lodash.debounce"
import { ViewProducts } from "@/features/product/components/view.products"
import { useEffect } from "react"
import { toast } from "sonner"
import { DEFAULT_SALE } from "../constants/new.order"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Trash } from "lucide-react"
import { useAuth } from "@/providers/auth"
import { totalFn } from "../services/utils"
import { getClients } from "@/functions/clients"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger } from "@/components/ui/kibo-ui/combobox"

export const UpsertOrder = ({ order }: { order?: Order }) => {

    const { data } = useQuery({
        enabled: !!order?.id,
        queryKey: KEYS.order.getById(order?.id ?? 0),
        queryFn: () => getOrderById(order?.id ?? 0),
        initialData: order
    })

    const { mutateAsync: upsertOrderFn } = useMutation({
        mutationFn: upsertOrder
    })

    const form = useForm<UpsertOrderSchema>({
        resolver: zodResolver(upsertOrderSchema),
        defaultValues: {
            id: order?.id,
            title: order?.title,
            total: order?.total,
            sales: order?.sales.map((sale) => ({
                id: sale.id,
                createdAt: sale.createdAt,
                total: sale.total,
                productsOnSale: sale.productsOnSale.map((productOnSale) => ({
                    saleId: productOnSale.saleId,
                    productId: productOnSale.productId,
                    order: productOnSale.quantity,
                    price: productOnSale.price,
                    quantity: productOnSale.quantity,
                    product: productOnSale.product
                }))
            }))
        }
    })

    const submit = (data: UpsertOrderSchema) => {
        console.log("Submitted data:", data)
        // Handle form submission logic here
        upsertOrderFn(data)
    }

    const debouncedSave = debounce(submit, 1000)

    useEffect(() => {
        toast(
            <div className="max-h-48 overflow-auto text-xs font-mono whitespace-pre-wrap">
                {JSON.stringify(form.formState.errors)}
            </div>
        )
    }, [form.formState.errors])

    return (
        <>
            <Form {...form}>
                <FormUpsertOrder
                    form={form}
                    onAutoSave={(data) => debouncedSave(data)}
                />
            </Form>
        </>
    )
}

interface FormProps<T extends FieldValues> {
    form: UseFormReturn<T>
    onAutoSave: (data: T) => void
}

const FormUpsertOrder = ({ form, onAutoSave }: FormProps<UpsertOrderSchema>) => {

    return (
        <div className="p-2 bg-slate-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 w-full bg-slate-700">
                <PanelOrder form={form} onAutoSave={onAutoSave} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 bg-pink-600">
                <FormUpsertSeal form={form} onAutoSave={onAutoSave} />
                <FormWorks form={form} onAutoSave={onAutoSave} />
            </div>

        </div>
    )
}

const PanelOrder = ({ form, onAutoSave }: { form: UseFormReturn<UpsertOrderSchema>, onAutoSave: (data: UpsertOrderSchema) => void }) => {

    const { data: clients } = useQuery({
        queryKey: KEYS.client.getAll(),
        queryFn: getClients,
        select: data => data.clients,
        initialData: { clients: [] }
    })

    return (
        <>
            <FormField
                control={form.control}
                name={`total`}
                render={({ field }) => (
                    <FormItem className="">
                        <FormLabel htmlFor={`total`}>Total</FormLabel>
                        <FormControl>
                            <Input
                                {...field}
                                className="text-yellow-700 dark:text-yellow-400 border-0 focus-visible:ring-0 shadow-none w-[14ch] inline bg-transparent"
                                onBlur={() => form.handleSubmit(onAutoSave)()}
                            />
                        </FormControl>
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name={`clientId`}
                render={({ field }) => (
                    <FormItem>
                        <Combobox
                            type="clients"
                            data={clients.map(({ id, name }) => ({ value: String(id), label: name }))}
                            defaultValue={String(field.value)}
                            onValueChange={(value) => {
                                field.onChange(value)
                                form.handleSubmit(onAutoSave)()
                            }}
                        >
                            <FormControl>
                                <ComboboxTrigger />
                            </FormControl>
                            <ComboboxContent>
                                <ComboboxInput />
                                <ComboboxEmpty />
                                <ComboboxList>
                                    <ComboboxGroup>
                                        {clients.map(({ id, name }) => (
                                            <ComboboxItem key={id} value={String(id)}>{name}</ComboboxItem>
                                        ))}
                                    </ComboboxGroup>
                                </ComboboxList>
                            </ComboboxContent>
                        </Combobox>
                    </FormItem>
                )}
            />

        </>

    )
}

const FormWorks = ({ form, onAutoSave }: FormProps<UpsertOrderSchema>) => {
    const works = useFieldArray({ control: form.control, name: "works", keyName: 'key' })
    const { user, hasPermission } = useAuth()
    return (
        <div>
            <Button onClick={() => works.append({ total: 0 })}>Adicionar novo trabalho</Button>
            {works.fields.map((sale, index) => (
                <div key={sale.key}>
                    <h3>Sale {index + 1}</h3>
                    <FormField
                        control={form.control}
                        name={`works.${index}.total`}
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Total</FormLabel>
                                <FormControl>
                                    <Input {...field} type="number" onBlur={() => form.handleSubmit(onAutoSave)()} />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </div>
            ))}
        </div>
    )
}

const FormUpsertSeal = ({ form, onAutoSave }: { form: UseFormReturn<UpsertOrderSchema>, onAutoSave: (data: UpsertOrderSchema) => void }) => {

    const { user, hasPermission } = useAuth()
    const sales = useFieldArray({ control: form.control, name: "sales", keyName: 'key' })

    return (
        <div>
            <Button onClick={() => sales.append(DEFAULT_SALE)}>Nova venda</Button>
            <Card>
                {sales.fields.map((sale, index) => (
                    <div key={sale.id}>
                        <CardHeader>
                            <CardTitle>Venda</CardTitle>
                            <CardDescription>{form.watch(`sales.${index}.id`)}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Controller
                                name={`sales.${index}`}
                                control={form.control}
                                render={({ field }) => {
                                    const products = field.value.productsOnSale?.map((p) => ({ ...p.product, order: p.quantity, })) ?? []

                                    return (
                                        <ViewProducts
                                            products={sale.productsOnSale?.map(({ product, ...rest }) => ({
                                                id: product?.id,
                                                name: product.name,
                                                cost: product.cost,
                                                price: product.price,
                                                stock: product.stock,
                                                order: rest.quantity,
                                                salesOnProduct: []
                                            })) ?? []}

                                            onSelect={(products) => {
                                                const total = products.reduce((acc, product) => {
                                                    acc += product.price * (product?.order ?? 1)
                                                    return acc
                                                }, 0)
                                                sales.update(index, {
                                                    ...sale,
                                                    total,
                                                    productsOnSale: products.map((product) => ({
                                                        price: product.price,
                                                        quantity: product.order ?? 1,
                                                        product,
                                                    })),
                                                })

                                                const t = form.getValues('sales')?.reduce((acc, sale) => {
                                                    acc += sale.productsOnSale?.reduce((acc_, product) => {
                                                        acc_ += product.price * (product?.quantity ?? 1)
                                                        return acc_
                                                    }, 0) ?? 0
                                                    return acc
                                                }, 0) ?? 0
                                                form.setValue(`total`, t, { shouldDirty: true, shouldValidate: true })
                                                form.setValue(`sales.${index}.total`, total, { shouldDirty: true, shouldValidate: true })
                                                form.handleSubmit(onAutoSave)()
                                            }}
                                        />
                                    )
                                }}
                            />
                        </CardContent>

                        <CardFooter className="flex justify-between">
                            <FormField
                                control={form.control}
                                name={`sales.${index}.total`}
                                render={({ field }) => (
                                    <FormItem className="">
                                        <FormLabel htmlFor={`sales.${index}.total`}>Total parcial</FormLabel>
                                        <FormControl>
                                            <Input
                                                className="text-yellow-700 dark:text-yellow-400 border-0 focus-visible:ring-0 shadow-none w-[14ch] inline bg-transparent"
                                                {...field}
                                                onBlur={() => form.handleSubmit(onAutoSave)()}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            {!!user && <Button
                                size={"icon"}
                                onClick={() => {
                                    sales.remove(index)
                                    form.handleSubmit(onAutoSave)()
                                }}
                                disabled={!hasPermission(user, 'order', 'delete')}
                            >
                                <Trash />
                            </Button>}
                        </CardFooter>

                    </div>
                ))}

            </Card>

        </div>
    )
}