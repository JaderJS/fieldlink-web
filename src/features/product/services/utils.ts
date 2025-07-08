import { RowSelectionState } from "@tanstack/react-table"

export const rowSelectDefault = (products: (Product & Partial<{ order: number }>)[]) => {
    return products.reduce((acc, product) => {
        if (product.order && product.order > 0 && product.id != null) {
            acc[String(product.id)] = true
        }
        return acc
    }, {} as RowSelectionState)
}
