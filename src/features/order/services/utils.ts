import { UseFormReturn } from "react-hook-form"
import { UpsertOrderSchema } from "../schema/upsert.schema"

export const recalculateTotalFn = (form: UseFormReturn<UpsertOrderSchema>) => {
    const totalSales = form
        .getValues('sales')
        ?.reduce((acc, sale) => {
            acc += sale.productsOnSale?.reduce((acc_, { price, quantity }) => {
                acc_ += price * (quantity ?? 1)
                return acc_
            }, 0)
            return acc
        }, 0) ?? 0

    const totalWorks = form
        .getValues('works')
        ?.reduce((acc, work) => {
            acc += work.sales?.reduce((acc_, sale) => {
                acc_ += sale.productsOnSale?.reduce((acc__, { price, quantity }) => {
                    acc__ += price * (quantity ?? 1)
                    return acc__
                }, 0)
                return acc_
            }, 0) ?? 0
            acc += work.otherValues?.reduce((acc__, { price }) => {
                acc__ += price
                return acc__
            }, 0) ?? 0
            return acc
        }, 0) ?? 0

    const totalOtherValues = form.getValues('otherValues')?.reduce((acc, { price }) => {
        acc += price
        return acc
    }, 0) ?? 0

    const total = totalSales + totalWorks + totalOtherValues

    const transactions = form.getValues('transactions')

    const newTransactions = transactions.map((transaction) => ({
        ...transaction,
        price: total / transactions.length,
    }))

    form.setValue('total', total, { shouldDirty: true, shouldValidate: true })
    form.setValue('transactions', newTransactions, { shouldDirty: true, shouldValidate: true })

    return totalSales + totalWorks
}

export const recalculateTotalWithTotalFn = (form: UseFormReturn<UpsertOrderSchema>, { total }: { total: number }) => {
    const transactions = form.getValues('transactions')
    const discount = (1 - form.getValues('discount'))

    const totalWithDiscount = total * discount

    const newTransactions = transactions.map((transaction) => ({
        ...transaction,
        price: totalWithDiscount / transactions.length,
    }))

    form.setValue('total', totalWithDiscount, { shouldDirty: true, shouldValidate: true })
    form.setValue('transactions', newTransactions, { shouldDirty: true, shouldValidate: true })

    return total
}

export const recalculateTotalInWork = (form: UseFormReturn<UpsertOrderSchema>, { index, index_ }: { index: number, index_: number }) => {

    const work = form.getValues(`works.${index}`)

    const sales = work.sales?.reduce((acc, sale) => {
        return acc + (sale.total ?? 0)
    }, 0) ?? 0

    const otherValues = work.otherValues?.reduce((acc, { price }) => {
        return acc + price
    }, 0) ?? 0
    const total = sales + otherValues

    form.setValue(`works.${index}.total`, total, {
        shouldDirty: true,
        shouldValidate: true,
    })

    // const totalWorks = form
    //     .getValues('works')
    //     ?.reduce((acc, work) => {
    //         const flag = work.sales?.reduce((acc_, sale) => {
    //             acc_ += sale.productsOnSale.reduce((acc__, { price, quantity }) => {
    //                 acc__ += price * (quantity ?? 1)
    //                 return acc__
    //             }, 0)
    //             return acc_
    //         }, 0) ?? 0
    //         // form.setValue(`works.${index}.sales.${index_}.total`, flag)
    //         form.setValue(`works.${index}.total`, flag)
    //         acc += flag
    //         return acc
    //     }, 0) ?? 0


    return 0
}
