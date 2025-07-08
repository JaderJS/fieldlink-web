'use client'

import { KEYS } from "@/core/keys"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getCoreRowModel, RowPinningState, useReactTable } from "@tanstack/react-table"
import { getProducts, upsertProduct } from "../services/crud"
import { UpsertProductDialog } from "./upsert.btn.product"
import { Button } from "@/components/ui/button"
import { RenderTable } from "@/components/global/table"
import { columns } from "../services/columns"
import { useEffect, useState } from "react"
import { DEFAULT } from "../constants/new.product"
import { RowSelectionState } from "@tanstack/react-table"
import { rowSelectDefault } from "../services/utils"


export type ProductWithOptionalOrder = Product & Partial<{ order: number }>

interface ViewProductsProps {
    products: ProductWithOptionalOrder[]
    enableQuery?: boolean
    onCallback?: (data: ProductWithOptionalOrder[]) => void
    onSelect?: (data: ProductWithOptionalOrder[]) => void
}

export const ViewProducts = ({ products, enableQuery = true, onCallback, onSelect }: ViewProductsProps) => {
    const queryClient = useQueryClient()

    const { data: productsQuery } = useQuery<{ products: ProductWithOptionalOrder[] }>({
        queryKey: KEYS.product.getAll(),
        queryFn: getProducts,
        initialData: { products },
        enabled: enableQuery,
        select: (data) => {
            const map = new Map(products.map(p => [p.id, p.order]))
            return {
                products: data.products.map(p => ({
                    ...p,
                    order: map.get(p.id) ?? 0
                }))
            }
        }
    })

    const { mutateAsync: upsertProductFn } = useMutation({
        mutationFn: upsertProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: KEYS.product.getAll() })
        }
    })

    const [data, setData] = useState<ProductWithOptionalOrder[]>(productsQuery.products)
    const [rowSelection, setRowSelection] = useState<RowSelectionState>(rowSelectDefault(productsQuery.products))

    const table = useReactTable({
        data,
        columns: columns,
        getRowId: (row) => String(row.id),
        getCoreRowModel: getCoreRowModel(),
        onRowSelectionChange: setRowSelection,
        state: {
            rowSelection
        },
        meta: {
            updateData: (rowIndex, columnId, values) => {

                const newData = data.map((row, index) => {
                    if (index === rowIndex) {
                        if (typeof values === 'object') {
                            return { ...data[rowIndex]!, ...values }
                        }
                        return { ...data[rowIndex]!, [columnId]: values }
                    }
                    return row
                })

                setData(newData)
                onCallback?.(newData)
                const selectedRowsIds = table.getSelectedRowModel().rows.map((row) => row.original.id)
                const selectedRows = newData.filter(({ id }) => selectedRowsIds.includes(id))
                onSelect?.(selectedRows)
            },
            addRow: () => {
                upsertProductFn(DEFAULT)
            }
        }
    })

    useEffect(() => {
        setData(productsQuery.products)
    }, [productsQuery])

    return (
        <>
            <UpsertProductDialog title="Produto">
                <Button> Novo produto</Button>
            </UpsertProductDialog>
            <RenderTable table={table} columns={columns} />
        </>
    )
}