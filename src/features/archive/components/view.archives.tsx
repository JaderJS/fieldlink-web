'use client'

import { useQueryClient } from "@tanstack/react-query"
import { ColumnDef, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { columns } from "../core/columns.view.archives"
import { DataTable } from "@/features/table/components/table/render"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useState } from "react"
import { UpsertArchive } from "./upsert.archive"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"

interface ViewArchiveProps {
    transaction?: Pick<Transaction, "id">
    archives: Archive[]
}

const ViewArchives = ({ transaction, archives }: ViewArchiveProps) => {
    const queryClient = useQueryClient()

    const [open, setOpen] = useState(false)
    const actionColumn: ColumnDef<Archive> = {
        id: 'actions',
        header: 'Ações',
        cell: ({ row }) => <><MoreActions archive={row.original} transaction={transaction} /></>
    }

    const table = useReactTable<Archive>({
        data: archives,
        columns: [...columns, actionColumn],
        getCoreRowModel: getCoreRowModel(),
        meta: {
            addRow: () => {
                setOpen(true)
            }
        }
    })

    return (
        <>
            <Dialog onOpenChange={setOpen} open={open}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle></DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <UpsertArchive connect={{ transaction: { id: transaction?.id } }} />
                </DialogContent>
            </Dialog>
            <DataTable table={table} columns={columns} />
        </>
    )
}

interface MoreActionsProps {
    archive: Archive
    transaction?: Pick<Transaction, "id">
}

const MoreActions = ({ transaction, archive }: MoreActionsProps) => {

    const [openUpsertArchive, setOpenUpsertArchive] = useState(false)

    return (
        <>
            <Dialog open={openUpsertArchive} onOpenChange={setOpenUpsertArchive}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle></DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <UpsertArchive {...archive} connect={{ transaction: { id: transaction?.id } }} />
                </DialogContent>
            </Dialog>
            <DropdownMenu>
                <DropdownMenuTrigger>
                    <MoreHorizontal />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="start">
                    <DropdownMenuLabel>Mais opções</DropdownMenuLabel>
                    <DropdownMenuGroup>
                        <DropdownMenuItem onClick={() => setOpenUpsertArchive(true)} onSelect={(e) => e.preventDefault()}>
                            Editar
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    )
}

export { ViewArchives }