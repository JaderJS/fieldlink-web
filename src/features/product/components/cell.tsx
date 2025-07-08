'use client'

import { Column, Table } from "@tanstack/react-table"
import { Row } from "@tanstack/react-table"
import Image from "next/image"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { ArrowBigDown, Coins, DollarSign, Edit, Minus, MoreHorizontal, Plus, Trash } from "lucide-react"
import { ChangeEvent, useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { KEYS, QUERY_KEY } from "@/core/keys"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { formatToBRL, getColorBgByFirstLetter } from "@/components/utils"
import { Badge } from "@/components/ui/badge"
import { updateProduct } from "@/functions/productsv2"
import { CurrencyInput } from "@/components/global/money.input"
import { deleteProduct } from "../services/crud"
import { UpsertProduct } from "./upsert.product"



interface DefaultCellProps<T> {
    getValue: Function
    row: Row<T>
    column: Column<T>
    table: Table<T>
}

const CellIndex = <T,>({ getValue, row, table }: DefaultCellProps<T>) => {

    const isSelect = row.getIsSelected()
    const isPined = row.getIsPinned()

    return (
        <div className="group flex items-center">
            {!isSelect && <span className="group-hover:invisible">{row.index}</span>}
            <Checkbox
                className={cn("invisible group-hover:visible", isSelect && 'visible')}
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                aria-label="Select row"
            />
        </div>
    )
}

const CellImage = <T,>({ getValue, row }: DefaultCellProps<T>) => {
    const src = getValue() as string
    return (
        <>
            <Image src={src} alt="miniature" height={60} width={60} className="h-[60px] w-auto" />
        </>
    )
}

const CellMoney = <T,>({ table, column, row, getValue }: DefaultCellProps<Product>) => {

    const product = row.original
    const isSelect = row.getIsSelected()

    const [amount, setAmount] = useState<number>(product.price)

    const onChange = (value: number) => {
        table.options.meta?.updateData?.(row.index, column.id, { ...product, price: value })
        setAmount(value)
    }

    return (
        <>
            <div className="flex flex-col justify">
                <div className="flex items-center">
                    <CurrencyInput
                        className="border-0 shadow-none w-[14ch] inline bg-transparent"
                        readOnly={!isSelect}
                        defaultValue={amount}
                        onCallback={(value) => onChange(value)}
                    />
                </div>

                {isSelect && <div className="px-2 flex flex-wrap">
                    <div className="flex items-center px-1">
                        <DollarSign className="h-3 w-3 text-emerald-500" />
                        <span className="text-xs">{formatToBRL(product.price)}</span>
                    </div>
                    <div className="flex items-center px-1">
                        <Coins className="h-3 w-3 text-yellow-500" />
                        <span className="text-xs">{formatToBRL(product.cost)}</span>
                    </div>
                </div>}
            </div>
        </>
    )
}

const CellOrder = <T,>({ table, column, row, getValue }: DefaultCellProps<Product & Partial<{ order: number }>>) => {
    const product = row.original
    const stock = product.stock

    const [order, setOrder] = useState<number>(product.order && product?.order > 0 ? product.order : stock)

    const isSelected = row.getIsSelected()

    const handleUp = () => {
        const newOrder = order + 1
        setOrder(newOrder)
        table.options.meta?.updateData?.(row.index, column.id, { ...product, order: newOrder })
    }

    const handleDown = () => {
        const newOrder = order <= 0 ? 0 : order - 1
        setOrder(newOrder)
        table.options.meta?.updateData?.(row.index, column.id, { ...product, order: newOrder })
    }

    return (
        <>
            <div className="flex flex-nowrap items-center">
                {isSelected && <Button size="icon" className="icon" variant="ghost" onClick={handleUp}>
                    <Plus />
                </Button>}
                {isSelected && <span className={cn(order > stock && 'text-red-500')}>{order}</span>}
                {!isSelected && <span>{stock}</span>}
                {isSelected && <Button disabled={order <= 0} size="icon" variant="ghost" onClick={handleDown}>
                    <Minus />
                </Button>}
            </div>

        </>
    )
}

const CellCategory = <T,>({ getValue, row }: DefaultCellProps<T>) => {

    const value = getValue() as string

    return (
        <>
            <Badge className={getColorBgByFirstLetter(value)}>{value}</Badge>
        </>
    )
}

const CellActions = <T,>({ row }: DefaultCellProps<Product>) => {

    const queryClient = useQueryClient()

    const [showModal, setShowModal] = useState(false)

    const product = row.original

    const { mutateAsync: deleteProductFn } = useMutation({
        mutationFn: deleteProduct,
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: KEYS.product.getAll() })
        }
    })

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem
                    onClick={() => deleteProductFn(product.id)}
                >
                    <Trash /> Deletar?
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                    <Dialog open={showModal} onOpenChange={setShowModal}>
                        <DialogTrigger>
                            <div className="flex gap-x-2">
                                <Edit className="h-4 w-4" /> Editar?
                            </div>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogTitle></DialogTitle>
                            <DialogDescription></DialogDescription>
                            <UpsertProduct product={product} />
                            {/* <UpsertProduct product={product} onSubmit={() => setShowModal(false)} /> */}
                        </DialogContent>
                    </Dialog>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export {
    CellIndex,
    CellImage,
    CellOrder,
    CellMoney,
    CellCategory,
    CellActions
}