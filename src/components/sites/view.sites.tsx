'use client'
import { getAllProperties, Property, Site } from "@/functions/properties"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { ColumnDef, ColumnFiltersState, flexRender, getCoreRowModel, getFilteredRowModel, useReactTable, Table as ITable, getPaginationRowModel } from "@tanstack/react-table"
import { formatDistanceToNow as now } from 'date-fns'
import { Button } from "../ui/button"
import { ArrowUpDown, ChevronDown, Edit, MoreHorizontal, MoveVertical, Plus, Search, Trash } from "lucide-react"
import { ptBR } from "date-fns/locale"
import { Input } from "../ui/input"
import { useState } from "react"
import { useParams } from "next/navigation"
import { toast } from "sonner"
import Link from "next/link"
import { Badge } from "../ui/badge"
import { cn } from "@/lib/utils"
import { getColorBgByFirstLetter } from "../utils"
import { getAllSitesInProperty, SiteProps } from "@/functions/sites"
import { ViewMoreSite } from "./viewmore.site"
import { InsertOneSite } from "./insertone.site"

const ViewSites = () => {
    const { _id: property_id } = useParams<{ _id: string }>()
    const { data, refetch: refreshPropertiesFn } = useQuery({ queryKey: ['get-all-sites-in-property', { property_id }], queryFn: getAllSitesInProperty, initialData: { sites: [] } })
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const [globalFilter, setGlobalFilter] = useState<string>("")

    const columns: ColumnDef<SiteProps>[] = [
        {
            id: 'count',
            accessorKey: 'count',
            header: () => <span>#</span>,
            cell: ({ row }) => <span className="text-muted-foreground">{row.index}</span>
        },
        {
            accessorKey: 'RX',
            cell: ({ row }) => <span className="text-muted-foreground">{row.original.frequency.rx / 1E6} MHz</span>
        },
        {
            accessorKey: 'TX',
            cell: ({ row }) => <span className="text-muted-foreground">{row.original.frequency.tx / 1E6} MHz</span>
        },
        {
            accessorKey: 'Tipo',
            cell: ({ row }) => <Badge className={cn(getColorBgByFirstLetter("A"))}>Digital</Badge>
        },
        // {
        //     accessorKey: 'updatedAt',
        //     header: ({ column }) => (
        //         <Button className="text-muted-foreground px-0" variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
        //             Ultima modificação <ArrowUpDown />
        //         </Button>
        //     ),
        //     cell: ({ row }) => (
        //         <div className="text-muted-foreground">
        //             {now(row.getValue('updatedAt'), { locale: ptBR })}
        //         </div>
        //     )
        // },
        {
            id: 'actions',
            accessorKey: 'actions',
            enableHiding: false,
            cell: ({ row }) => <Actions site={{ ...row.original }} />
        }
    ]

    const table = useReactTable({
        data: data?.sites,
        columns,
        getFilteredRowModel: getFilteredRowModel(),
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onColumnFiltersChange: setColumnFilters,
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: (row, columnId, filterValue) => {
            const searchValue = filterValue.toLowerCase()
            return Object.values(row.original).some((value) =>
                String(value).toLowerCase().includes(searchValue)
            )
        },
        state: {
            columnFilters,
            globalFilter
        },
    })


    return (
        <>
            <div className="w-full">
                <div className="flex items-center py-4">
                    <InsertOneSite property_id={property_id} onSave={() => refreshPropertiesFn()}>
                        <Button className="px-6"><Plus /></Button>
                    </InsertOneSite>
                    {/* <SelectHiddenColumns table={table} /> */}
                </div>

                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <TableRow key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                        </TableHead>
                                    ))}
                                </TableRow>
                            ))}
                        </TableHeader>
                        <TableBody>
                            {table.getRowModel().rows.length ?
                                (table.getRowModel().rows.map((row) => (
                                    <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                                        {row.getVisibleCells().map((cell) => (
                                            <TableCell key={cell.id} id={String(cell.getValue())}>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                ))) :
                                <TableRow>
                                    <TableCell colSpan={columns.length} className="h-24 text-center">
                                        No results.
                                    </TableCell>
                                </TableRow>
                            }
                        </TableBody>
                    </Table>
                </div>
                <FooterTable table={table} />
            </div>
        </>
    )
}

interface TableProps<T> {
    table: ITable<T>
}
const SelectHiddenColumns = <T,>({ table }: TableProps<T>) => {
    return (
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
    )
}

const FooterTable = <T,>({ table }: TableProps<T>) => {
    return (
        <div className="flex items-center justify-end space-x-2 py-4">
            <div className="flex-1 text-sm text-muted-foreground">
                {table.getFilteredRowModel().rows.length} linha(s)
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
    )
}

const Actions = ({ site }: { site: Site }) => {

    const { _id: property_id } = useParams<{ _id: string }>()
    const { invalidateQueries } = useQueryClient()
    const { mutateAsync: deleteOneGroupFn } = useMutation({})

    const handleDeleteOneGroup = ({ property_id, group_id }: { property_id: string, group_id: string }) => {
        // const subscribe = deleteOneGroupFn({ property_id, group_id })
        // toast.promise(subscribe, { loading: 'Excluindo grupo', success: 'Grupo excluído com sucesso' })
        invalidateQueries({ queryKey: ['property', property_id] })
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
                <ViewMoreSite property_id={property_id} site={site}>
                    <DropdownMenuItem onSelect={(event) => { event.preventDefault() }}>
                        <Search />
                        Ver mais
                    </DropdownMenuItem>
                </ViewMoreSite>
                <InsertOneSite property_id={property_id} site_id={site._id}>
                    <DropdownMenuItem onSelect={(event) => { event.preventDefault() }}> <Edit />Editar</DropdownMenuItem>
                </InsertOneSite>
                <DropdownMenuSeparator />
                <DropdownMenuItem><Trash />Delete</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export { ViewSites }