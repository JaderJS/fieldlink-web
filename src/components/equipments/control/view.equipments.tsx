'use client'

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CheckboxIcon } from "@radix-ui/react-icons"
import { formatDistanceToNow as now } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
    ColumnDef,
    ColumnFiltersState,
    SortingState,
    VisibilityState,
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table"
import { ArrowUpDown, ChevronDown, MoreHorizontal, Trash } from "lucide-react"
import { useState } from "react"
import { UpsertOneEquipmentInSite } from "./upsert.equipment.site"
import { Equipments, Property } from "@/functions/properties"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import { getColorBgByFirstLetter } from "@/components/utils"
import { cn } from "@/lib/utils"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { deleteOneEquipment } from "@/functions/equipment"
import Link from "next/link"

export type Payment = {
    id: string
    sn: string
    model: string
    amount: number
    status: "pending" | "processing" | "success" | "failed"
}





const ViewEquipmentsInSite = ({ property }: { property: Property }) => {
    const [sorting, setSorting] = useState<SortingState>([])
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
    const [rowSelection, setRowSelection] = useState({})

    const clientQuery = useQueryClient()
    const { mutateAsync: deleteOneEquipmentFn } = useMutation({ mutationFn: deleteOneEquipment })

    const columns: ColumnDef<Equipments>[] = [

        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                    aria-label="Select all"
                />
            ),
            cell: ({ row }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => row.toggleSelected(!!value)}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            accessorKey: 'image',
            header: 'Miniatura',
            cell: ({ row }) => <Image alt="miniature" width={30} height={30} src={row.original.model.profileUrl} />
        },
        {
            accessorKey: '_id',
            cell: ({ row }) => (<span className="text-muted-foreground text-center">{row.getValue('_id')}</span>)
        },
        {
            accessorKey: "id",
            header: ({ column }) => (
                <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
                    ID
                    <ArrowUpDown />
                </Button>
            ),
            cell: ({ row }) => <div className="text-muted-foreground">{row.getValue("id")}</div>,
        },
        {
            accessorKey: 'sn',
            header: "Numero serial",
            cell: ({ row }) => (
                <div className="text-muted-foreground">{row.getValue('sn')}</div>
            )
        },
        {
            accessorKey: 'updatedAt',
            header: ({ column }) => (
                <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                    Ultima modificação <ArrowUpDown />
                </Button>
            ),
            cell: ({ row }) => (
                <div>
                    {now(row.getValue('updatedAt'), { locale: ptBR })}
                </div>
            )
        },
        {
            accessorKey: 'model',
            header: 'Modelo',
            cell: ({ row }) => <div>{row.original.model.model}</div>
        },
        {
            accessorKey: 'manufacturer',
            header: 'Fabricante',
            cell: ({ row }) => <div>{row.original.model.manufacturer}</div>
        },
        {
            accessorKey: 'groups',
            header: 'Grupos',
            cell: ({ row }) => <div className="flex flex-wrap gap-2">
                {row.original.groups.map((group) =>
                    <Badge key={group._id} className={cn(getColorBgByFirstLetter(group.name))}>
                        <Link href='#100'>{group?.name} | {group?.id}</Link>
                    </Badge>
                )}
            </div>
        },
        {
            accessorKey: 'actions',
            id: "actions",
            enableHiding: false,
            cell: ({ row }) => {
                const _id = row.getValue('_id') as string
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
                            <DropdownMenuItem onClick={() => handleDeleteOneEquipment(_id)}>Delete <Trash /></DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )
            },
        },
    ]

    const equipments = property.equipments

    if (!equipments) {
        return (<></>)
    }

    const table = useReactTable({
        data: equipments,
        columns,
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: setRowSelection,
        state: {
            sorting,
            columnFilters,
            columnVisibility,
            rowSelection,
        },
    })

    const handleDeleteOneEquipment = (equipment_id: string) => {
        clientQuery.invalidateQueries({ queryKey: ['property', property._id] })
        deleteOneEquipmentFn({ property_id: property._id, equipment_id })
    }

    return (
        <>
            <div className="w-full">
                <div className="flex items-center py-4">
                    <UpsertOneEquipmentInSite property={property} />
                    <Input
                        placeholder="Filter emails..."
                        value={(table.getColumn("id")?.getFilterValue() as string) ?? ""}
                        onChange={(event) =>
                            table.getColumn("id")?.setFilterValue(event.target.value)
                        }
                        className="max-w-sm"
                    />
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="ml-auto">
                                Columns <ChevronDown />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            {table
                                .getAllColumns()
                                .filter((column) => column.getCanHide())
                                .map((column) => {
                                    return (
                                        <DropdownMenuCheckboxItem
                                            key={column.id}
                                            className="capitalize"
                                            checked={column.getIsVisible()}
                                            onCheckedChange={(value) =>
                                                column.toggleVisibility(!!value)
                                            }
                                        >
                                            {column.id}
                                        </DropdownMenuCheckboxItem>
                                    )
                                })}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => {
                                        return (
                                            <TableHead key={header.id}>
                                                {header.isPlaceholder
                                                    ? null
                                                    : flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )}
                                            </TableHead>
                                        )
                                    })}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map((row) => (
                                    <TableRow
                                        key={row.id}
                                        data-state={row.getIsSelected() && "selected"}
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell key={cell.id}>
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={columns.length}
                                        className="h-24 text-center"
                                    >
                                        No results.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
                <div className="flex items-center justify-end space-x-2 py-4">
                    <div className="flex-1 text-sm text-muted-foreground">
                        {table.getFilteredSelectedRowModel().rows.length} de{" "}
                        {table.getFilteredRowModel().rows.length} linha(s) selecionadas.
                    </div>
                    <div className="space-x-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                        >
                            Anterior
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                        >
                            Proximo
                        </Button>
                    </div>
                </div>
            </div>

        </>
    )
}

export { ViewEquipmentsInSite }