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
    price: number
    costValue: number
    saleValue: number
    quantity: number
}

const ViewProducts = () => {

    const { data, dataUpdatedAt } = useQuery({
        queryKey: [QUERY_KEY.adm.getProducts],
        queryFn: getProducts,
        select: data => data?.products
    })

    const products: Product[] | undefined = data?.map((product) => ({
        ...product,
        quantity: 0,
        value: product.price,
        costValue: product.costValue,
        saleValue: product.saleValue,
    }))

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
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 5 })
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
        autoResetAll: false,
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
        },
        defaultColumn: {
            size: 40,
            maxSize: 100,
            minSize: 10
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

interface ViewProductsWithSelectProps {
    onSelect?: (data: Product[]) => void
    products?: Product[]
}

const ViewProductsWithSelect = ({ onSelect, products }: ViewProductsWithSelectProps) => {

    const { data: productsQuery } = useQuery({
        queryKey: [QUERY_KEY.adm.getProducts],
        queryFn: getProducts,
        select: data => data?.products,
        initialData: {
            categories: [],
            products: products?.map((p) => ({ ...p, costValue: p.costValue, saleValue: p.saleValue, quantity: 0, price: 0 })) ?? []
        }
    })

    const [data, setData] = useState<Product[]>(products ?? [])
    const [showModal, setShowModal] = useState<boolean>(false)
    const [rowSelection, setRowSelection] = useState<RowSelectionState>(rowSelectDefault(products ?? []))
    const [grouping, setGrouping] = useState<GroupingState>([])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 5 })
    const [rowPinning, setRowPinning] = useState<RowPinningState>({
        top: pinDefault(products ?? []),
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
        autoResetAll: false,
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
        },
        defaultColumn: {
            size: 40,
            maxSize: 100,
            minSize: 10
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

    useEffect(() => {
        const bufferProducts: Product[] = products?.map((p) => ({ ...p, quantity: p.quantity })) ??
            productsQuery?.map((p) => ({
                ...p,
                quantity: products?.find(({ id }) => id === p.id)?.quantity ?? 0,
            })) ?? []
        setRowSelection(rowSelectDefault(bufferProducts))
        setRowPinning({ top: pinDefault(bufferProducts) })
        setData(bufferProducts)
    }, [productsQuery])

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

export { ViewProducts, ViewProductsWithOutQuery, ViewProductsWithSelect }