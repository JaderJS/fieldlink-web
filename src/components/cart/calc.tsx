'use client'

import { UseFormReturn, useWatch } from "react-hook-form"
import { UpsertCartSchema } from "./functions"
import { useEffect, useRef } from "react"
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Input as InputMoney } from '@/components/global/input.money'

const Total = ({ form }: { form: UseFormReturn<UpsertCartSchema> }) => {

    const totalObserver = useWatch({ control: form.control, name: 'payment.total' })
    const transactionsObserver = useWatch({ control: form.control, name: 'payment.transactions' }) ?? []
    const productsObserver = useWatch({ control: form.control, name: 'cart.productsOnCart' })
    const otherValuesObserver = useWatch({ control: form.control, name: 'otherValues' })
    const touch = Object.entries(form.formState.touchedFields).length !== 0

    useEffect(() => {
        const totalInProducts = productsObserver.reduce((sum, { price, quantity }) => (sum + Number(price * quantity)), 0) || 0
        const totalInOtherValues = otherValuesObserver?.reduce((sum, { price }) => sum + Number(price), 0) || 0
        form.setValue('payment.total', (totalInProducts + totalInOtherValues))
    }, [productsObserver, otherValuesObserver])

    useEffect(() => {
        const transactions = form.getValues('payment.transactions')

        if (!touch)
            return

        const [zero, ...updateTransactions] = transactions.map((t, index) => ({
            ...t,
            value: !isNaN(totalObserver) && transactions.length > 0 ? totalObserver / transactions.length : 0,
        }))

        form.setValue(`payment.total`, totalObserver)
        form.setValue(`payment.transactions`, [zero, ...updateTransactions])
    }, [totalObserver, transactionsObserver.length])

    return (
        <>
            <FormField
                name="payment.total"
                control={form.control}
                render={({ field }) => (
                    <FormItem className="w-40" >
                        <FormControl>
                            <InputMoney
                                type="currency"
                                className="text-4xl font-bold h-fit border-none shadow-none text-center text-yellow-500"
                                {...field}
                            />
                        </FormControl>
                        <FormMessage className="text-nowrap" />
                    </FormItem>
                )}
            />
        </>
    )
}


export { Total }