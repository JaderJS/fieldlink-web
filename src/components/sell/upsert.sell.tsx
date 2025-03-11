'use client'

import { QUERY_KEY } from "@/core/keys"
import { upsertPurchase, getProducts, getSuppliers, Products, Cart, Order, upsertOrder } from "@/functions/productsv2"
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useMemo, useState } from "react"
import { useFieldArray, useForm, UseFormReturn, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "../ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { DEFAULT, DEFAULT_OTHER_VALUES, DEFAULT_TRANSACTION, upsertOrderSchema, UpsertOrderSchema } from "./functions"
import { Total } from "./calc"
import { FormInstallments } from "./form/installments"
import { FormOrder } from "./form/order"
import { FormSelectSupplier } from "./form/select.client"

export interface UpsertBaseCartProps {
    form: UseFormReturn<UpsertOrderSchema>
}

const UpsertSell = ({ order }: { order?: Order }) => {
    const { push } = useRouter()
    const queryClient = useQueryClient()

    const { mutateAsync: upsertPurchaseFn } = useMutation({
        mutationFn: upsertOrder,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getOrders] })
            push(`/adm/stock`)
        }
    })

    console.log(order)

    const form = useForm<UpsertOrderSchema>({
        resolver: zodResolver(upsertOrderSchema),
        defaultValues: !!order ? {
            id: order.id,
            clientId: order.client.id,
            otherValues: order.otherValues.map(({ id, name, price }) => ({
                id, name, price
            })),
            status: order.status,
            productsOnOrder: order.productsOnOrder.map(({ product, price, quantity }) => ({ id: product.id, price, quantity: Math.abs(quantity) })),
            payment: {
                total: order.total,
                transactions: order.transactions.map(({ id, value, period, bankId, fromAt }) => ({ id, fromAt, periodId: period.id, bankId, value })) ?? [{ value: 0 }]
            }
        } : DEFAULT
    })

    const submit = (data: UpsertOrderSchema) => {
        console.log(data)

        const promise = upsertPurchaseFn({ ...data, payment: { ...data.payment } })

        toast.promise(promise, { loading: 'Carregando compra...', success: 'Compra efetuada com sucesso!' })
    }

    return (
        <div className="flex flex-col gap-y-3 p-6">
            <Form {...form}>
                <FormCart form={form} />
                <Button onClick={form.handleSubmit(submit)}>Fatorar pedido</Button>
            </Form>
        </div>
    )
}

const FormCart = ({ form }: { form: UseFormReturn<UpsertOrderSchema> }) => {
    return (
        <>
            <div className="flex flex-wrap justify-between gap-6">
                <div className="flex-1 w-full bg-muted rounded-lg flex flex-col p-6 justify-center items-center">
                    <Total form={form} />
                    <span className="text-muted-foreground text-sm text-nowrap">Valor sugerido</span>
                </div>
                <div className="flex-auto min-w-[480px] bg-muted rounded-lg p-6">
                    <FormInstallments form={form} />
                </div>
            </div>
            <div className="flex gap-x-6">
                <FormSelectSupplier form={form} />
            </div>
            <FormOrder form={form} />
        </>
    )
}

export { UpsertSell }