'use client'

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Column, Row, Table } from "@tanstack/react-table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Button } from "../ui/button"
import { MoreHorizontal, Trash } from "lucide-react"
import { QUERY_KEY } from "@/core/keys"
import { deleteGroup, Group } from "@/functions/groups"

interface DefaultCellProps<T> {
    getValue: Function
    row: Row<T>
    column: Column<T>
    table: Table<T>
}

const CellActions = <T,>({ row }: DefaultCellProps<Group>) => {

    const queryClient = useQueryClient()
    const group = row.original
    const { mutateAsync: deleteGroupFn } = useMutation({
        mutationFn: deleteGroup,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getGroups] })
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
                    onClick={() => deleteGroupFn(group.id)}
                >
                    <Trash /> Deletar?
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export { CellActions }