import { Work } from "@/features/transaction/routes/services";
import { UseFormReturn } from "react-hook-form";
import { UpsertOrderSchema } from "../schema/upsert.schema";

export const recalculateTotalFn = (form: UseFormReturn<UpsertOrderSchema>) => {
    const totalSales = form
        .getValues('sales')
        ?.reduce((acc, sale) => {
            acc += sale.productsOnSale.reduce((acc_, { price, quantity }) => {
                acc_ += price * (quantity ?? 1)
                return acc_
            }, 0)
            return acc
        }, 0) ?? 0

    const totalWorks = form
        .getValues('works')
        ?.reduce((acc, work) => {
            acc += work.sales?.reduce((acc_, sale) => {
                acc_ += sale.productsOnSale.reduce((acc__, { price, quantity }) => {
                    acc__ += price * (quantity ?? 1)
                    return acc__
                }, 0)
                return acc_
            }, 0) ?? 0
            return acc
        }, 0) ?? 0

    const total = totalSales + totalWorks
    form.setValue('total', total, { shouldDirty: true, shouldValidate: true })

    return totalSales + totalWorks
}

export const recalculateTotalInWork = (form: UseFormReturn<UpsertOrderSchema>, { index, index_ }: { index: number, index_: number }) => {

    const totalWorks = form
        .getValues('works')
        ?.reduce((acc, work) => {
            const flag = work.sales?.reduce((acc_, sale) => {
                acc_ += sale.productsOnSale.reduce((acc__, { price, quantity }) => {
                    acc__ += price * (quantity ?? 1)
                    return acc__
                }, 0)
                return acc_
            }, 0) ?? 0
            form.setValue(`works.${index}.sales.${index_}.total`, flag)
            form.setValue(`works.${index}.total`, flag)
            acc += flag
            return acc
        }, 0) ?? 0


    return 0
}
