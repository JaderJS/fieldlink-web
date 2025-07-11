'use client'

import { KEYS } from "@/core/keys"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getOrderById, upsertOrder } from "../services/crud"
import { Controller, FieldValues, useFieldArray, useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { upsertOrderSchema, UpsertOrderSchema } from "../schema/upsert.schema"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import debounce from "lodash.debounce"
import { ViewProducts } from "@/features/product/components/view.products"
import { memo, useEffect, useMemo } from "react"
import { toast } from "sonner"
import { DEFAULT, DEFAULT_SALE } from "../constants/new.order"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { RefreshCcw, Trash } from "lucide-react"
import { useAuth } from "@/providers/auth"
import { recalculateTotalFn, recalculateTotalInWork } from "../services/utils"
import { getClients } from "@/functions/clients"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger } from "@/components/ui/kibo-ui/combobox"
import { cn } from "@/lib/utils"
import { Editor } from "@/features/editor"

export const UpsertOrder = ({ id }: { id: number }) => {
    const queryClient = useQueryClient()
    const { data } = useQuery({
        queryKey: KEYS.order.getById(id),
        queryFn: () => getOrderById(id),
        select: data => data.order,
    })

    const { mutateAsync: upsertOrderFn } = useMutation({
        mutationFn: upsertOrder,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: KEYS.order.getById(id) })
        }
    })

    const form = useForm<UpsertOrderSchema>({
        resolver: zodResolver(upsertOrderSchema),
        defaultValues: {
            id: data?.id,
            clientId: data?.clientId,
            title: data?.title,
            total: data?.total,
            sales: data?.sales?.map((sale) => ({
                id: sale.id,
                createdAt: sale.createdAt,
                total: sale.total,
                productsOnSale: sale.productsOnSale?.map((productOnSale) => ({
                    saleId: productOnSale.saleId,
                    productId: productOnSale.productId,
                    order: productOnSale.quantity,
                    price: productOnSale.price,
                    quantity: productOnSale.quantity,
                    product: productOnSale.product
                }))
            })),
            works: data?.works?.map((work) => ({
                id: work.id,
                total: work.total,
                sales: work.sales?.map((sale) => ({
                    id: sale.id,
                    createdAt: sale.createdAt,
                    total: sale.total,
                    productsOnSale: sale.productsOnSale?.map((productOnSale) => ({
                        saleId: productOnSale.saleId,
                        productId: productOnSale.productId,
                        order: productOnSale.quantity,
                        price: productOnSale.price,
                        quantity: productOnSale.quantity,
                        product: productOnSale.product
                    }))
                }))
            }))
        }
    })

    const submit = (data: UpsertOrderSchema) => {
        console.log("Submitted data:", data)
        upsertOrderFn(data)
    }

    const debouncedSave = debounce(submit, 1000)

    useEffect(() => {
        if (!data) return
        form.reset({
            id: data?.id,
            clientId: data?.clientId,
            title: data?.title,
            total: data?.total,
            sales: data?.sales?.map((sale) => ({
                id: sale.id,
                createdAt: sale.createdAt,
                total: sale.total,
                productsOnSale: sale.productsOnSale?.map((productOnSale) => ({
                    saleId: productOnSale.saleId,
                    productId: productOnSale.productId,
                    order: productOnSale.quantity,
                    price: productOnSale.price,
                    quantity: productOnSale.quantity,
                    product: productOnSale.product
                }))
            })),
            works: data?.works?.map((work) => ({
                id: work.id,
                total: work.total,
                sales: work.sales?.map((sale) => ({
                    id: sale.id,
                    createdAt: sale.createdAt,
                    total: sale.total,
                    productsOnSale: sale.productsOnSale?.map((productOnSale) => ({
                        saleId: productOnSale.saleId,
                        productId: productOnSale.productId,
                        order: productOnSale.quantity,
                        price: productOnSale.price,
                        quantity: productOnSale.quantity,
                        product: productOnSale.product
                    }))
                }))
            }))
        })
    }, [data])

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

    const isGrid = !Array.isArray(form.watch('works')?.length)

    return (
        <div className="p-2">
            <div className="grid auto-rows-min gap-4 grid-cols-1 lg:grid-cols-3">
                <PanelOrder form={form} onAutoSave={onAutoSave} />
            </div>
            <div className={cn("grid auto-rows-min grid-cols-1 gap-2", isGrid && "grid-cols-2")}>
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
            <div className="flex justify-center aspect-video rounded-xl bg-muted">
                <Button variant="ghost" onClick={() => recalculateTotalFn(form)} size="icon"><RefreshCcw /></Button>
                <FormField
                    control={form.control}
                    name={`total`}
                    render={({ field }) => (
                        <FormItem className="flex flex-col justify-center items-center rounded-lg">
                            <FormControl>
                                <Input
                                    {...field}
                                    className="text-4xl text-center font-bold text-yellow-700 dark:text-yellow-400 border-0 ring-0 focus-visible:ring-0 shadow-none inline bg-transparent"
                                    onBlur={() => form.handleSubmit(onAutoSave)()}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            <div className="flex justify-center items-center aspect-video rounded-xl bg-muted">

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
                                    <ComboboxTrigger className="w-full" />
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
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            <div className="flex justify-center items-center aspect-video rounded-xl bg-muted"></div>
        </>

    )
}

const FormWorks = ({ form, onAutoSave }: FormProps<UpsertOrderSchema>) => {

    const { user, hasPermission } = useAuth()
    const works = useFieldArray({ control: form.control, name: "works", keyName: 'key' })

    return (
        <div className="flex flex-col">
            <Button variant={"link"} onClick={() => works.append({ total: 0 })}>Novo trabalho</Button>
            {works.fields.map((work, index) => (
                <Card key={work.key}>
                    <CardHeader>
                        <CardTitle>Trabalho</CardTitle>
                        <CardDescription>{work.id}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <FormSalesInWork form={form} onAutoSave={onAutoSave} index={index} />
                    </CardContent>
                    <CardFooter className="flex justify-between">
                        <FormField
                            control={form.control}
                            name={`works.${index}.total`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Total</FormLabel>
                                    <FormControl>
                                        <Input {...field}
                                            className="text-yellow-700 dark:text-yellow-400 border-0 focus-visible:ring-0 shadow-none w-[14ch] inline bg-transparent"
                                            onBlur={() => form.handleSubmit(onAutoSave)()} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {user && <Button
                            size={"icon"}
                            disabled={!hasPermission(user, 'work', 'delete')}
                            onClick={() => {
                                works.remove(index)
                                form.handleSubmit(onAutoSave)()
                            }}>
                            <Trash />
                        </Button>}
                    </CardFooter>

                </Card>
            ))}
        </div>

    )
}

const FormSalesInWork = ({ form, onAutoSave, index }: FormProps<UpsertOrderSchema> & { index: number }) => {
    const { user, hasPermission } = useAuth()
    const sales = useFieldArray({ control: form.control, name: `works.${index}.sales`, keyName: 'key' })

    return (
        <>
            <Button
                disabled={sales.fields.length > 0}
                variant={"link"}
                onClick={() => sales.append(DEFAULT_SALE)}
            >
                Nova venda
            </Button>

            {sales.fields.map((sale, index_) => (
                <Card key={sale.id}>
                    <CardHeader>
                        <CardTitle>Venda</CardTitle>
                        <CardDescription>{sale.id}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Controller
                            name={`works.${index}.sales.${index_}`}
                            control={form.control}
                            render={({ field }) => {
                                const products = field.value.productsOnSale?.map((p) => ({
                                    ...p.product,
                                    order: {
                                        quantity: p.quantity,
                                        price: p.price
                                    }
                                })) ?? []
                                return (
                                    <FormItem>
                                        <FormControl>
                                            {products && <ViewProducts
                                                products={products}
                                                onSelect={(products) => {

                                                    const total = products.reduce((acc, product) => {
                                                        acc += product.price * (product?.order?.quantity ?? 1)
                                                        return acc
                                                    }, 0)
                                                    sales.update(index, {
                                                        id: sale.id,
                                                        total,
                                                        productsOnSale: products.map((product) => ({
                                                            price: product.order?.price ?? 0,
                                                            quantity: product.order?.quantity ?? 0,
                                                            product,
                                                        })),
                                                    })

                                                    recalculateTotalInWork(form, { index, index_ })
                                                    recalculateTotalFn(form)
                                                    form.handleSubmit(onAutoSave)()
                                                }}
                                            />}
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )
                            }}
                        />
                    </CardContent>

                    <CardFooter className="flex justify-between">
                        <FormField
                            control={form.control}
                            name={`works.${index}.sales.${index_}.total`}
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
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {!!user && <Button
                            size={"icon"}
                            onClick={() => {
                                sales.remove(index)
                                recalculateTotalInWork(form, { index, index_ })
                                recalculateTotalFn(form)
                                form.handleSubmit(onAutoSave)()
                            }}
                            disabled={!hasPermission(user, 'order', 'delete')}
                        >
                            <Trash />
                        </Button>}
                    </CardFooter>

                </Card>
            ))}

        </>
    )
}

const FormUpsertSeal = ({ form, onAutoSave }: { form: UseFormReturn<UpsertOrderSchema>, onAutoSave: (data: UpsertOrderSchema) => void }) => {

    const { user, hasPermission } = useAuth()
    const sales = useFieldArray({ control: form.control, name: "sales", keyName: 'key' })

    return (
        <div className="flex flex-col gap-1">
            <Button variant={"link"} onClick={() => sales.append(DEFAULT_SALE)}>Nova venda</Button>
            {sales.fields.map((sale, index) => (
                <Card key={sale.id}>
                    <CardHeader>
                        <CardTitle>Venda</CardTitle>
                        <CardDescription>{sale.id}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Editor content={`<p>Adicione algo</p>`}/>
                        <FormField
                            name={`sales.${index}`}
                            control={form.control}
                            render={({ field }) => {
                                const products = field.value.productsOnSale?.map((p) => ({
                                    ...p.product,
                                    order: {
                                        quantity: p.quantity,
                                        price: p.price
                                    }
                                })) ?? []
                                return (
                                    <FormItem>
                                        <FormControl>
                                            {products && <ViewProducts
                                                products={products}
                                                onSelect={(products) => {

                                                    const total = products.reduce((acc, product) => {
                                                        acc += product.price * (product?.order?.quantity ?? 1)
                                                        return acc
                                                    }, 0)
                                                    sales.update(index, {
                                                        id: sale.id,
                                                        total,
                                                        productsOnSale: products.map((product) => ({
                                                            price: product.order?.price ?? 0,
                                                            quantity: product.order?.quantity ?? 0,
                                                            product,
                                                        })),
                                                    })

                                                    const totalSales = products.reduce((acc, { order }) => {
                                                        acc += (order?.price ?? 1) * (order?.quantity ?? 1)
                                                        return acc
                                                    }, 0)

                                                    recalculateTotalFn(form)
                                                    // const t = recalculateTotalFn(form)
                                                    // form.setValue(`total`, t, { shouldDirty: true, shouldValidate: true })
                                                    form.setValue(`sales.${index}.total`, totalSales, { shouldDirty: true, shouldValidate: true })
                                                    form.handleSubmit(onAutoSave)()
                                                }}
                                            />}
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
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
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {!!user && <Button
                            size={"icon"}
                            onClick={() => {
                                sales.remove(index)
                                recalculateTotalFn(form)
                                form.handleSubmit(onAutoSave)()
                            }}
                            disabled={!hasPermission(user, 'order', 'delete')}
                        >
                            <Trash />
                        </Button>}
                    </CardFooter>

                </Card>
            ))}

        </div>
    )
}