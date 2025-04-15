'use client'

import { QUERY_KEY } from "@/core/keys"
import { upsertPurchase, getProducts, getSuppliers, Products, Cart } from "@/functions/productsv2"
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import { MultiSelect } from "../ui/multi-select"
import { useEffect, useMemo, useState } from "react"
import { z } from "zod"
import { useFieldArray, useForm, UseFormReturn, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "../ui/button"
import { Lock, Minus, Plus, Trash } from "lucide-react"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { DEFAULT, DEFAULT_OTHER_VALUES, DEFAULT_TRANSACTION, upsertCartSchema, UpsertCartSchema } from "./functions"
import { Total } from "./calc"
import { FormInstallments } from "./form/installments"
import { FormOrder } from "./form/order"
import { FormSelectSupplier } from "./form/select.supplier"
import { useTouch } from "@/providers/touch"

export interface UpsertBaseCartProps {
    form: UseFormReturn<UpsertCartSchema>
}

const UpsertCart = ({ cart }: { cart?: Cart }) => {
    const { unlocked } = useTouch()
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
            {unlocked && <div className="absolute inset-0 flex flex-col bg-slate-200/60 z-50 justify-center items-center">
                <Lock size={64} />
                <span>Dê um duplo click para poder alterar o conteúdo</span>
            </div>}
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