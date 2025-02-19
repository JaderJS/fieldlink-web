'use client'

import { QUERY_KEY } from "@/core/keys"
import { upsertPurchase, getProducts, getSuppliers, Products, Cart } from "@/functions/productsv2"
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import { MultiSelect } from "../ui/multi-select"
import { useEffect, useMemo, useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { z } from "zod"
import { useFieldArray, useForm, UseFormReturn, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { Minus, Plus, Trash } from "lucide-react"
import Image from "next/image"
import { Input } from "../ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { getBanks } from "@/functions/banks"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { formatToBRL } from "../utils"
import { DEFAULT, DEFAULT_OTHER_VALUES, DEFAULT_TRANSACTION, upsertCartSchema, UpsertCartSchema } from "./functions"
import { Product, ViewProductsWithOutQuery } from "./view.products"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../ui/table"
import { InputCalendar } from "../global/calendar"
import { InputFocusMoney } from "../global/Input.focus.money"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs"
import { getAllPeriods } from "@/functions/period"

const UpsertCart = ({ cart }: { cart?: Cart }) => {
    console.log(cart)
    const { push } = useRouter()
    const queryClient = useQueryClient()

    const { mutateAsync: upsertPurchaseFn } = useMutation({
        mutationFn: upsertPurchase,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getOrders] })
            push(`/adm/stock`)
        }
    })

    const form = useForm<UpsertCartSchema>({
        resolver: zodResolver(upsertCartSchema),
        defaultValues: !!cart ? {
            id: cart.id,
            supplierId: cart.supplier.id,
            otherValues: cart.otherValues.map(({ id, name, price }) => ({
                id, name, price
            })),
            products: cart.productsOnCart.map((p) => ({ id: p.product.id, price: p.price, quantity: p.quantity })),
            payment: {
                bankId: cart.transaction?.[0]?.bankId ?? 0,
                transactions: cart.transaction.map(({ id, value, period, fromAt }) => ({ id, fromAt, periodId: period.id, value })) ?? [{ value: 0 }]
            }
        } : {}
    })

    const submit = (data: UpsertCartSchema) => {
        console.log(data)

        const promise = upsertPurchaseFn({ ...data, payment: { ...data.payment } })

        toast.promise(promise, { loading: 'Carregando compra...', success: 'Compra efetuada com sucesso!' })
    }

    useEffect(() => {
        console.log(form.formState.errors)
    }, [form.formState])

    return (
        <div className="flex flex-col gap-y-3 p-6">
            <Form {...form}>
                <FormDetailsService form={form} />
                <FormProducts form={form} />
                <FormOtherValues form={form} />
                <Button onClick={form.handleSubmit(submit)}>Fatorar pedido</Button>
            </Form>
        </div>
    )
}

const FormProducts = ({ form }: { form: UseFormReturn<UpsertCartSchema> }) => {

    const { fields, replace } = useFieldArray({ control: form.control, name: 'products', keyName: 'cuid' })

    const { data, dataUpdatedAt } = useQuery({
        queryKey: [QUERY_KEY.adm.getProducts],
        queryFn: getProducts,
        select: data => data.products,
    })

    const products_: Product[] | undefined = data?.map(({ ...p }) => ({
        ...p,
        quantity: fields.find(({ id }) => id === p.id)?.quantity ?? 0,
        value: fields.find(({ id }) => id === p.id)?.price ?? p.price,
    }))

    return (
        <>
            <FormField
                name="products"
                control={form.control}
                render={() => (
                    <FormItem>
                        <FormControl>
                            {Array.isArray(products_) && products_.length > 0 && (
                                <ViewProductsWithOutQuery
                                    key={dataUpdatedAt}
                                    products={products_}
                                    onSelect={(p) => replace(p.map(({ id, quantity, value }) => ({ id, quantity, price: value })))}
                                />
                            )}
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </>
    )
}

const FormOtherValues = ({ form }: { form: UseFormReturn<UpsertCartSchema> }) => {

    const { fields, append, remove } = useFieldArray({ control: form.control, name: 'otherValues', keyName: 'cuid' })

    return (
        <>
            {fields.map((field, index) => (
                <div key={index} className="flex gap-x-1">
                    <FormField
                        name={`otherValues.${index}.name`}
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="w-full">
                                <FormControl>
                                    <Input {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        name={`otherValues.${index}.price`}
                        control={form.control}
                        render={({ field }) => (
                            <FormItem>
                                <FormControl>
                                    <Input type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button variant="destructive" size="icon" onClick={() => remove(index)}>
                        <Trash />
                    </Button>
                </div>
            ))}
            <Button
                className="w-full"
                variant="ghost"
                onClick={() => append(DEFAULT_OTHER_VALUES)}
            >
                Adicionar outros valores?
            </Button>
        </>
    )
}

const FormDetailsService = ({ form }: { form: UseFormReturn<UpsertCartSchema> }) => {
    const { data: suppliers } = useQuery({
        queryKey: [QUERY_KEY.adm.getSuppliers],
        queryFn: getSuppliers,
        select: data => data.suppliers
    })

    return (
        <div className="grid auto-rows-min gap-4 md:grid-cols-2 grid-cols-1">
            <div className="aspect-video rounded-xl bg-muted/50 flex flex-col justify-center items-center p-3">
                <FormPaymentService form={form} />
            </div>
            <div className=" aspect-video rounded-xl bg-muted/50 flex flex-col justify-center items-center">
                <FormField
                    name="supplierId"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="space-y-0">
                            <FormLabel>Fornecedor</FormLabel>
                            <Select
                                defaultValue={!!field.value ? `${field.value}` : undefined}
                                onValueChange={field.onChange}
                            >
                                <FormControl>
                                    <SelectTrigger >
                                        <SelectValue placeholder="Selecione o fornecedor" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {suppliers?.map(({ id, name }) => (
                                        <SelectItem key={id} value={`${id}`}>{name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
        </div>
    )
}

const FormPaymentService = ({ form }: { form: UseFormReturn<UpsertCartSchema> }) => {

    const { data: periods } = useQuery({
        queryKey: [QUERY_KEY.getPeriod],
        queryFn: getAllPeriods,
        select: data => data.periods
    })

    const { data: banks } = useQuery({
        queryKey: [QUERY_KEY.getBanks],
        queryFn: getBanks,
        select: data => data.banks
    })

    const { fields, append, update, remove } = useFieldArray({ control: form.control, name: 'payment.transactions', keyName: 'cuid' })

    const products = useWatch({ control: form.control, name: "products" })
    const otherValues = useWatch({ control: form.control, name: 'otherValues' })
    const totalProducts = Number(products?.reduce((acc, p) => acc + (p.quantity * p.price), 0) || 0)
    const totalOtherValues = Number(otherValues?.reduce((acc, v) => acc + (+v.price), 0) || 0)
    console.log(totalProducts, totalOtherValues)
    const total = totalOtherValues + totalProducts

    const handleValue = (index: number, newValue: number) => {

        const remainingTotal = total - newValue
        fields.map((f, index_) => {
            form.setValue(`payment.transactions.${index_}`, { ...f, value: remainingTotal / (fields.length - 1) })
        })

        const newField = fields.find((_, index_) => index_ === index)
        if (newField) {
            form.setValue(`payment.transactions.${index}`, { ...newField, value: newValue })
        }
    }

    useEffect(() => {
        fields.map((f, index_) => {
            form.setValue(`payment.transactions.${index_}`, { ...f, value: total / fields.length })
        })
    }, [total, fields.length])

    return (

        <Tabs defaultValue="total" className="w-full h-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="total">Total</TabsTrigger>
                <TabsTrigger value="installments">Parcelas</TabsTrigger>
            </TabsList>
            <TabsContent value="installments" className="flex flex-col space-y-1">
                <FormField
                    name="payment.bankId"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <Select
                                defaultValue={!field.value ? undefined : String(field.value)}
                                onValueChange={field.onChange}
                            >
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione o banco" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {banks?.map(({ id, name }) => (
                                        <SelectItem key={id} value={`${id}`}>{name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {fields.length !== 0 && <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>#</TableHead>
                            <TableHead>Período</TableHead>
                            <TableHead>Agendando para?</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead>Ação</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {fields.map(({ id, periodId, fromAt, value }, index) => (
                            <TableRow key={index}>
                                <TableCell>{index + 1}</TableCell>
                                <TableCell>
                                    <FormField
                                        name={`payment.transactions.${index}.periodId`}
                                        control={form.control}
                                        render={({ field }) => (
                                            <FormItem>
                                                <Select
                                                    defaultValue={field.value === 0 ? '' : String(field.value)}
                                                    onValueChange={(value) => field.onChange(`${value}`)}
                                                >
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Selecione o período" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {periods?.map(({ id, name }) => (
                                                            <SelectItem value={`${id}`} key={id}>{name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                </TableCell>
                                <TableCell>
                                    <FormField
                                        name={`payment.transactions.${index}.fromAt`}
                                        control={form.control}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <InputCalendar value={field.value} onChange={(value) => field.onChange(value)} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </TableCell>
                                <TableCell>
                                    <FormField
                                        name={`payment.transactions.${index}.value`}
                                        control={form.control}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <InputFocusMoney value={field.value} onChange={(e) => handleValue(index, +e.target.value)} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Button
                                        className=""
                                        variant="destructive"
                                        size="icon"
                                        disabled={index === 0}
                                        onClick={() => remove(index)}
                                    >
                                        <Trash />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                    <TableFooter>
                        <TableRow>
                            <TableCell colSpan={4}>Total</TableCell>
                            <TableCell className="text-yellow-600 font-bold">{formatToBRL(total)}</TableCell>
                        </TableRow>
                    </TableFooter>
                </Table>}
                <Button variant="link" onClick={() => append(DEFAULT_TRANSACTION)}>Adicionar parcela</Button>
            </TabsContent>
            <TabsContent value="total" className="h-full flex flex-col items-center justify-center">
                <span className="text-4xl text-yellow-500">{formatToBRL(total)}</span>
                <span className="opacity-0">hidden</span>
            </TabsContent>

        </Tabs>

    )
}

export { UpsertCart }