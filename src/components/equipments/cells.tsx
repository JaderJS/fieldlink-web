'use client'

import { deleteEquipment, Equipment } from "@/functions/equipment"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Column, Row, Table } from "@tanstack/react-table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Button } from "../ui/button"
import { Edit, MoreHorizontal, Trash } from "lucide-react"
import { QUERY_KEY } from "@/core/keys"
import { useAuth } from "@/providers/auth"
import { UpsertEquipment } from "./upsert.equipment"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { useState } from "react"

interface DefaultCellProps<T> {
    getValue: Function
    row: Row<T>
    column: Column<T>
    table: Table<T>
}

const CellActions = <T,>({ row }: DefaultCellProps<Equipment>) => {

    const { hasPermission, user } = useAuth()

    const [show, setShow] = useState(false)

    const queryClient = useQueryClient()
    const equipment = row.original
    const { mutateAsync: deleteEquipmentFn } = useMutation({
        mutationFn: deleteEquipment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getEquipments] })
        }
    })

    if (!user) return null

    return (
        <>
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
                        disabled={!hasPermission(user, "equipments", "delete")}
                        onClick={() => deleteEquipmentFn(equipment.id)}
                    >
                        <Trash /> Deletar?
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        disabled={!hasPermission(user, "equipments", "update")}
                        onClick={() => setShow(true)}
                    >
                        <Edit /> Editar?
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={show} onOpenChange={setShow}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle></DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <UpsertEquipment equipment={row.original}/>
                </DialogContent>
            </Dialog>
        </>

    )
}

export { CellActions }