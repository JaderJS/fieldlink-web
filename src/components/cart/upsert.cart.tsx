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
import { Product, ViewProductsWithOutQuery } from "../products/view.products"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../ui/table"
import { InputCalendar } from "../global/calendar"
import { InputFocusMoney } from "../global/Input.focus.money"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs"
import { getAllPeriods } from "@/functions/period"
import { Total } from "./calc"
import { FormInstallments } from "./form/installments"
import { FormOrder } from "./form/order"
import { FormSelectSupplier } from "./form/select.supplier"

export interface UpsertBaseCartProps {
    form: UseFormReturn<UpsertCartSchema>
}

const UpsertCart = ({ cart }: { cart?: Cart }) => {
    const { push } = useRouter()
    const queryClient = useQueryClient()

    const { mutateAsync: upsertPurchaseFn } = useMutation({
        mutationFn: upsertPurchase,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getCarts] })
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
            cart: {
                id: cart.id,
                status: cart.status,
                productsOnCart: cart.productsOnCart.map(({ product, price, quantity }) => ({ id: product.id, price, quantity }))
            },
            payment: {
                total: cart.total,
                transactions: cart.transaction.map(({ id, value, period, bankId, fromAt }) => ({ id, fromAt, periodId: period.id, bankId, value })) ?? [{ value: 0 }]
            }
        } : DEFAULT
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
                <FormCart form={form} />
                <Button onClick={form.handleSubmit(submit)}>Fatorar pedido</Button>
            </Form>
        </div>
    )
}

const FormCart = ({ form }: { form: UseFormReturn<UpsertCartSchema> }) => {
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

export { UpsertCart }