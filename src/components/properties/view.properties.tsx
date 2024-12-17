'use client'
import { getAllProperties, Property } from "@/functions/properties"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { ColumnDef, ColumnFiltersState, flexRender, getCoreRowModel, getFilteredRowModel, useReactTable, Table as ITable, getPaginationRowModel, VisibilityState } from "@tanstack/react-table"
import { formatDistanceToNow as now } from 'date-fns'
import { Button } from "../ui/button"
import { ArrowUpDown, ChevronDown, MoreHorizontal, MoveVertical, Plus, Search, Trash } from "lucide-react"
import { ptBR } from "date-fns/locale"
import { Input } from "../ui/input"
import { useState } from "react"
import { useParams } from "next/navigation"
import { toast } from "sonner"
import { InsertOneProperty } from "./insertone.property"
import Link from "next/link"
import { Badge } from "../ui/badge"
import { cn } from "@/lib/utils"
import { getColorBgByFirstLetter } from "../utils"
import { useIsMobile } from "@/hooks/use-mobile"
import { useSidebar } from "../ui/sidebar"
import { ScrollArea } from "../ui/scroll-area"

const ViewProperties = ({ className }: { className?: string }) => {
    const { data, refetch: refreshPropertiesFn } = useQuery({ queryKey: ['get-all-properties'], queryFn: getAllProperties, initialData: { properties: [] } })
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const [globalFilter, setGlobalFilter] = useState<string>("")
    const { isMobile } = useSidebar()

    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
        count: true,
        _id: false,
        manager: false,
        equipments: false,
        updatedAt: false,
        sites: !isMobile,
        encoder: !isMobile,
        decoder: !isMobile,
        tx: false,
        rx: false,
    })
    const columns: ColumnDef<Property>[] = [
        {
            id: 'count',
            accessorKey: 'count',
            header: () => <span>#</span>,
            cell: ({ row }) => <span className="text-muted-foreground">{row.index}</span>
        },
        {
            accessorKey: '_id',
            cell: ({ row }) => <span className="text-muted-foreground">{row.getValue('_id')}</span>
        },
        {
            accessorKey: 'name',
            cell: ({ row }) => <span className="text-muted-foreground">{row.getValue('name')}</span>
        },
        {
            accessorKey: 'manager',
            cell: ({ row }) => <span className="text-muted-foreground">{row.getValue('manager')}</span>
        },
        { accessorFn: (row) => row.sites?.[0]?.frequency?.rx ?? 0, id: 'rx', cell: ({ getValue }) => <span>{Number(getValue()) / 1E6}MHz</span> },
        {
            id: 'type',
            accessorKey: 'Tipo',
            cell: ({ row }) => {
                const type = row.original.sites?.filter((site) => !!site.system?.analog).length !== 0 ? 'Analógico' : 'Digital'
                return (
                    <Badge className={cn(getColorBgByFirstLetter(type))}>{type}</Badge>
                )
            }
        },

        {
            id: 'colorCode',
            header: 'Color code',
            cell: ({ row }) => {
                const digital = row.original.sites?.map((site) => ({ colorCode: site.system?.digital?.colorCode, slot: site.system?.digital?.slot }))
                return (
                    <span className="text-muted-foreground">{digital?.[0]?.colorCode ?? '-'}</span>
                )
            },
        },
        {
            id: 'slot',
            header: 'Slot',
            cell: ({ row }) => {
                const digital = row.original.sites?.map((site) => ({ colorCode: site.system?.digital?.colorCode, slot: site.system?.digital?.slot }))
                return (
                    <span className="text-muted-foreground">{digital?.[0]?.slot ?? '-'}</span>
                )
            },
        },
        {
            id: 'silent',
            header: 'Silenciador',
            cell: ({ row }) => {
                const analog = row.original.sites?.map((site) => ({ type: site.system?.analog?.type, encoder: site.system?.analog?.encoder, decoder: site.system?.analog?.decoder }))
                return (
                    <span className="text-muted-foreground">{analog?.[0]?.type ?? '-'}</span>
                )
            },
        },
        {
            id: 'encoder',
            header: 'Encoder',
            cell: ({ row }) => {
                const analog = row.original.sites?.map((site) => ({ type: site.system?.analog?.type, encoder: site.system?.analog?.encoder, decoder: site.system?.analog?.decoder }))
                return (
                    <span className="text-muted-foreground">{analog?.[0]?.encoder ?? 0}Hz</span>
                )
            },
        },
        {
            id: 'decoder',
            header: 'Decoder',
            cell: ({ row }) => {
                const analog = row.original.sites?.map((site) => ({ type: site.system?.analog?.type, encoder: site.system?.analog?.encoder, decoder: site.system?.analog?.decoder }))

                return (
                    <span className="text-muted-foreground">{analog?.[0]?.decoder ?? 0}Hz</span>
                )
            },
        },
        {
            accessorKey: 'sites',
            cell: ({ row }) => {
                return (
                    <span className="text-muted-foreground">{row.original.sites?.length}</span>
                )
            }
        },
        {
            accessorKey: 'equipments',
            header: () => <span>Equipamentos</span>,
            cell: ({ row }) => <span className="text-muted-foreground">{row.original.equipments?.length}</span>
        },
        {
            accessorKey: 'updatedAt',
            header: ({ column }) => (
                <Button className="text-muted-foreground px-0" variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                    Ultima modificação <ArrowUpDown />
                </Button>
            ),
            cell: ({ row }) => (
                <div className="text-muted-foreground">
                    {now(row.getValue('updatedAt'), { locale: ptBR })}
                </div>
            )
        },
        {
            id: 'actions',
            accessorKey: 'actions',
            enableHiding: false,
            cell: ({ row }) => <Actions property={row.original} />
        }
    ]

    const table = useReactTable({
        data: data?.properties,
        columns,
        getFilteredRowModel: getFilteredRowModel(),
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onColumnFiltersChange: setColumnFilters,
        onGlobalFilterChange: setGlobalFilter,
        onColumnVisibilityChange: setColumnVisibility,
        globalFilterFn: (row, columnId, filterValue) => {
            const searchValue = filterValue.toLowerCase();
            return Object.values(row.original).some((value) =>
                String(value).toLowerCase().includes(searchValue)
            )
        },
        state: {
            columnFilters,
            globalFilter,
            columnVisibility
        },
        initialState: {
            columnVisibility: {

            },
        }
    })

    return (
        <main className={cn('w-full', className)}>
            <div className="flex items-center py-4 gap-x-4">
                <InsertOneProperty onSave={() => refreshPropertiesFn()}>
                    <Button className="px-6" size="icon"><Plus /></Button>
                </InsertOneProperty>
                <Input
                    placeholder="Buscar em todas as colunas"
                    value={globalFilter ?? ""}
                    onChange={(e) => setGlobalFilter(e.target.value)}
                    className="max-w-sm"
                />
                <SelectHiddenColumns table={table} />
            </div>

            <div className="rounded-md border overflow-x-auto">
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
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center">
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* <div className="rounded-md border">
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
            </div> */}
            <FooterTable table={table} />

        </main>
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
    )
}

const Actions = ({ property }: { property: Property }) => {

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
                <DropdownMenuLabel >Actions</DropdownMenuLabel>
                <DropdownMenuItem asChild>
                    <Link href={`/dashboard/property/${property._id}`}>
                        Ver mais <Search />
                    </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Delete<Trash /></DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export { ViewProperties }