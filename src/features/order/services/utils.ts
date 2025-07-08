import { Work } from "@/features/transaction/routes/services";

export const totalFn = ({ works, sales }: { works?: Partial<Work[]>, sales: Partial<Sale>[] }) => {
    const totalWorks = works?.reduce((acc, work) => {

        return acc
    }, 0) ?? 0

    const totalSales = sales.reduce((acc, sale) => {
        acc += sale?.productsOnSale?.reduce((acc_, product) => {
            acc_ += product.price * (product.quantity ?? 1)
            return acc_
        }, 0) ?? 0
        return acc
    }, 0)

    return totalSales + totalWorks
}