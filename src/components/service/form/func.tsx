import { UseFormReturn, useWatch } from "react-hook-form"
import { UpsertServiceSchema } from "../functions"
import { useEffect, useRef } from "react"
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { CurrencyInput } from "@/components/global/money.input"
import { Input } from "@/components/ui/input"
import { Input as InputMoney } from '@/components/global/input.money'

const TotalInWork = ({ index, form }: { index: number, form: UseFormReturn<UpsertServiceSchema> }) => {
    const work = useWatch({ control: form.control, name: `works.${index}` })
    const otherValues = work.otherValues?.reduce((sum, { price }) => sum + Number(price), 0) || 0
    const productsOnOrder = work.order?.productsOnOrder?.reduce((sum, { price, quantity }) => sum + (Number(price) * Number(quantity)), 0) || 0
    const total = otherValues + productsOnOrder

    useEffect(() => {
        form.setValue(`works.${index}.total`, total)
    }, [total, index, form])

    return (
        <>
            <FormField
                name={`works.${index}.total`}
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormControl>
                            <InputMoney
                                className="border-none text-left font-bold text-yellow-500 "
                                type="currency"
                                {...field}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </>
    )
}

const Total = ({ form }: { form: UseFormReturn<UpsertServiceSchema> }) => {

    const works = useWatch({ control: form.control, name: `works` })
    const totalObserver = useWatch({ control: form.control, name: 'payment.total' })
    const transactionsObserver = useWatch({ control: form.control, name: 'payment.transactions' })
    const touch = Object.entries(form.formState.touchedFields).length !== 0
    const totalCalc_ = works?.reduce((sum, work) => {
        const otherValues = Number(work.total)
        return sum + otherValues
    }, 0)

    const totalCalc = isNaN(totalCalc_) ? 0 : totalCalc_

    useEffect(() => {
        if (!touch)
            return

        form.setValue(`payment.total`, totalCalc)
    }, [totalCalc])

    useEffect(() => {
        const transactions = form.getValues('payment.transactions')
        const total_ = form.getValues('payment.total')

        if (!touch)
            return
        // if (JSON.stringify(transactions) === JSON.stringify(form.formState.defaultValues?.payment?.transactions) && total_ === totalObserver) {
        //     return
        // }

        const [zero, ...updateTransactions] = transactions.map((t, index) => ({
            ...t,
            value: !isNaN(totalObserver) && transactions.length > 0 ? totalObserver / transactions.length : 0,
        }))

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


export { TotalInWork, Total }