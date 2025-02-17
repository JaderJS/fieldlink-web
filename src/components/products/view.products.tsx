'use client'

import { useIsMutating, useMutation, useMutationState, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query"
import { ColumnFiltersState, getCoreRowModel, getFilteredRowModel, useReactTable, getPaginationRowModel, RowSelectionRow, RowSelectionState, RowData, GroupingState } from "@tanstack/react-table"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { QUERY_KEY } from "@/core/keys"
import { columns } from "./columns"
import { getProducts, Products } from "@/functions/productsv2"
import { RenderTable, SkeletonTable } from "../global/table"
import { UpsertProduct } from "./upsert.product"
import { getGroupedRowModel } from "@tanstack/react-table"
import { getExpandedRowModel } from "@tanstack/react-table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { RowPinningState } from "@tanstack/react-table"
import { pinDefault, rowSelectDefault } from "./functions"

export interface Product extends Products {
    value: number
    quantity: number
}

const ViewProducts = () => {

    const { data, dataUpdatedAt } = useQuery({
        queryKey: [QUERY_KEY.adm.getProducts],
        queryFn: getProducts,
        select: data => data?.products
    })

    const products: Product[] | undefined = data?.map((product) => ({ ...product, quantity: 0, value: product.price }))
    
    return (
        <>
            {!!products && Array.isArray(products) && <ViewProductsWithOutQuery key={dataUpdatedAt} products={products} />}
        </>
    )
}

interface ViewProductsOrderProps {
    onSelect?: (data: Product[]) => void
    products: Product[]
}

const ViewProductsWithOutQuery = ({ onSelect, products }: ViewProductsOrderProps) => {

    const [data, setData] = useState<Product[]>(products)
    const [showModal, setShowModal] = useState<boolean>(false)
    const [rowSelection, setRowSelection] = useState<RowSelectionState>(rowSelectDefault(products))
    const [grouping, setGrouping] = useState<GroupingState>([])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 100 })
    const [rowPinning, setRowPinning] = useState<RowPinningState>({
        top: pinDefault(products),
        bottom: [],
    })

    const table = useReactTable<Product>({
        data: data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        onRowSelectionChange: (updater) => {
            setRowSelection((prev) => {
                const new_ = typeof updater === 'function' ? updater(prev) : updater
                const pin = Object.keys(new_)
                setRowPinning(() => ({ top: pin }))
                return new_
            })
        },
        onGroupingChange: setGrouping,
        onPaginationChange: setPagination,
        onRowPinningChange: setRowPinning,
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        autoResetExpanded: false,
        autoResetPageIndex: false,
        state: {
            rowSelection,
            grouping,
            pagination,
            rowPinning
        },
        meta: {
            updateData: (rowIndex, columnId, value) => {
                setData((prev) => {
                    const newPrev = prev.map((row, index) => {
                        if (index === rowIndex) {
                            if (typeof value === 'object') {
                                return { ...prev[rowIndex]!, ...value }
                            }
                            return { ...prev[rowIndex]!, [columnId]: value }
                        }
                        return row
                    })
                    return newPrev
                })
            },
            addRow: () => {
                setShowModal(true)
            }
        }
    })

    useEffect(() => {
        const selectedRows = table.getSelectedRowModel().rows.map((row) => row.original) as Product[]

        if (selectedRows.length === 0) {
            onSelect?.([])
            return
        }
        onSelect?.(selectedRows.filter(({ quantity }) => quantity > 0))
    }, [data, rowSelection])


    return (
        <>
            <Dialog open={showModal} onOpenChange={setShowModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle />
                        <DialogDescription />
                    </DialogHeader>
                    <UpsertProduct onSubmit={() => setShowModal(false)} />
                    <DialogFooter></DialogFooter>
                </DialogContent>
            </Dialog>
            {(!!data && Array.isArray(data)) ? <RenderTable table={table} columns={columns} /> : <SkeletonTable />}
        </>
    )
}

export { ViewProducts, ViewProductsWithOutQuery }