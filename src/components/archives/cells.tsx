'use client'

import { format, formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Column, Row, Table } from "@tanstack/react-table"
import Link from "next/link"
import { Archive, upsertArchive } from "@/functions/archives"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Button } from "../ui/button"
import { MoreHorizontal, Trash } from "lucide-react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"

interface DefaultCellProps<T> {
    getValue: Function
    row: Row<T>
    column: Column<T>
    table: Table<T>
}

const CellIndex = <T,>({ getValue, row }: DefaultCellProps<Archive>) => {

    const id = getValue()
    const index = row.index

    return (
        <span>{index}</span>
    )
}

const CellLinkTo = <T,>({ getValue, row, table }: DefaultCellProps<Archive>) => {
    const href = getValue() as string
    const title = row.original.title
    return (
        <Link href={href} target="_blank" rel="noopener noreferrer">{title}</Link>
    )
}

const CellLastUpdatedAt = <T,>({ getValue, row, table }: DefaultCellProps<T>) => {
    const value = getValue() as string
    const formatted = formatDistanceToNow(value, { locale: ptBR })

    return (
        <span>{formatted}</span>
    )
}

const CellActions = <T,>({ row }: DefaultCellProps<Archive>) => {

    const queryClient = useQueryClient()

    const { mutateAsync: updateTransactionFn } = useMutation({
        mutationFn: upsertArchive,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.getArchives] })
        }
    })

    const archive = row.original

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
                    onClick={() => updateTransactionFn({ ...archive, isDelete: true })}
                >
                    <Trash /> Deletar?
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}


export {
    CellIndex,
    CellLinkTo,
    CellLastUpdatedAt,
    CellActions
}
