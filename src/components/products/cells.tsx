'use client'

import { Column, Table } from "@tanstack/react-table"
import { Row } from "@tanstack/react-table"
import Image from "next/image"
import { Checkbox } from "../ui/checkbox"
import { Button } from "../ui/button"
import { ArrowBigDown, Coins, DollarSign, Edit, Minus, MoreHorizontal, Plus, Trash } from "lucide-react"
import { ChangeEvent, useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Product } from "./view.products"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "../ui/dialog"
import { UpsertProduct } from "./upsert.product"
import { formatToBRL, getColorBgByFirstLetter } from "../utils"
import { Badge } from "../ui/badge"
import { updateProduct } from "@/functions/productsv2"
import { CurrencyInput } from "../global/money.input"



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

const CellOrder = <T,>({ getValue, table, row, column }: DefaultCellProps<Product>) => {
    const stock = getValue() < 0 ? 0 : getValue()
    const product = row.original
    const [quantity, setQuantity] = useState<number>(product.quantity > 0 ? product.quantity : stock)
    const rowIsSelected = row.getIsSelected()
    const isSelect = row.getIsSelected()

    const handleUp = () => {
        setQuantity((prev) => prev + 1)
    }
    const handleDown = () => {
        if (quantity <= 0)
            return
        setQuantity((prev) => prev - 1)
    }

    useEffect(() => {
        table.options.meta?.updateData?.(row.index, column.id, { quantity })
    }, [quantity])

    return (
        <div className="flex flex-nowrap justify-center items-center">
            {rowIsSelected && <Button size="icon" className="icon" variant="ghost" onClick={handleUp}>
                <Plus />
            </Button>}
            {isSelect && <span className={cn(quantity > stock && 'text-red-500')}>{quantity}</span>}
            {!isSelect && <span>{stock}</span>}
            {rowIsSelected && <Button disabled={quantity <= 0} size="icon" variant="ghost" onClick={handleDown}>
                <Minus />
            </Button>}
        </div>
    )
}

const CellMoney = <T,>({ getValue, table, row, column }: DefaultCellProps<Product>) => {

    const product = row.original
    const isSelect = row.getIsSelected()
    const value_ = product.quantity === 0 ? product.saleValue : product.price

    const [value, setValue] = useState<number>(getValue())

    const onChange = (value: number) => {
        table.options.meta?.updateData?.(row.index, column.id, { price: value })
        setValue(value)
    }

    return (
        <>
            <div className="flex flex-col justify">
                <div className="flex items-center">
                    <CurrencyInput
                        className="border-0 shadow-none w-[14ch] inline bg-transparent"
                        readOnly={!isSelect}
                        defaultValue={value_}
                        onCallback={(value) => onChange(value)}
                    />
                </div>

                {isSelect && <div className="px-2 flex flex-wrap">
                    <div className="flex items-center px-1">
                        <DollarSign className="h-3 w-3 text-emerald-500" />
                        <span className="text-xs">{formatToBRL(product.costValue)}</span>
                    </div>
                    <div className="flex items-center px-1">
                        <Coins className="h-3 w-3 text-yellow-500" />
                        <span className="text-xs">{formatToBRL(product.saleValue)}</span>
                    </div>
                </div>}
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
    const { mutateAsync: updateProductFn } = useMutation({
        mutationFn: (body: any) => updateProduct(product.id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getProducts] })
        }
    })

    const handleDelete = () => {
        updateProductFn({ isDelete: true })
    }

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
                    onClick={handleDelete}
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
                            <UpsertProduct product={product} onSubmit={() => setShowModal(false)} />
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