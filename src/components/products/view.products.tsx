'use client'
import { getAllProperties, Property } from "@/functions/properties"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { ColumnDef, ColumnFiltersState, flexRender, getCoreRowModel, getFilteredRowModel, useReactTable, Table as ITable, getPaginationRowModel, RowSelectionRow } from "@tanstack/react-table"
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
import { UpsertProduct } from "./upsert.product"
import { QUERY_KEY } from "@/core/keys"
import { getProducts, Product, safeDelete } from "@/functions/products"
import { formatToBRL } from "@/functions/utils"
import Image from "next/image"
import { Checkbox } from "../ui/checkbox"

interface ViewProductsProps {
    variant?: 'all' | 'simple'
    onSelect?: (data: Product[]) => void
    className?: string
}

const ViewProducts = ({ variant = 'all', onSelect, className }: ViewProductsProps) => {

    const { data: products } = useQuery({ queryKey: [QUERY_KEY.getProducts], queryFn: getProducts, initialData: { products: [], tags: [] } })

    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const [globalFilter, setGlobalFilter] = useState<string>("")
    const [rowSelection, setRowSelection] = useState({})

    const columns: ColumnDef<Product>[] = [
        {
            id: "select",
            header: ({ table }) => (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) => {
                        table.toggleAllPageRowsSelected(!!value)
                        onSelect?.(table.getRowModel().rows.map((row) => row.original))
                    }}
                    aria-label="Select all"
                />
            ),
            cell: ({ row, table }) => (
                <Checkbox
                    checked={row.getIsSelected()}
                    onCheckedChange={(value) => {
                        row.toggleSelected(!!value)
                        onSelect?.(table.getRowModel().rows.map((row) => row.original))
                    }}
                    aria-label="Select row"
                />
            ),
            enableSorting: false,
            enableHiding: false,
        },
        {
            id: 'count',
            accessorKey: 'count',
            header: () => <span>#</span>,
            cell: ({ row }) => <span className="text-muted-foreground">{row.index}</span>
        },
        {
            accessorKey: 'tags',
            header: 'Categoria',
            cell: ({ row }) => <>{row.original.tags.map((tag) => <Badge className={getColorBgByFirstLetter(tag)}>{tag}</Badge>)}</>,
        },
        {
            accessorKey: 'image',
            header: 'Miniatura',
            cell: ({ row }) => <Image alt="miniature" width={30} height={30} src={row.original.thumbUrl} />
        },
        {
            accessorKey: 'name',
            header: 'Nome'
        },
        {
            accessorKey: 'description',
            header: 'Descrição'
        },
        {
            accessorKey: 'quantity',
            header: 'Quantidade'
        },
        {
            accessorKey: 'price',
            header: ({ column }) => (
                <Button className="text-muted-foreground px-0" variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                    Preço <ArrowUpDown />
                </Button>
            ),
            cell: ({ row }) => (
                <div className="text-muted-foreground">
                    {formatToBRL(row.original.price)}
                </div>
            )
        },
        {
            accessorKey: 'updatedBy',
            header: 'Modificado por?',
            cell: ({ row }) => <span>{row.original.updatedBy.name}</span>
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
            cell: ({ row }) => <Actions product={row.original}></Actions>
        }
    ]


    const table = useReactTable({
        data: products?.products,
        columns,
        getFilteredRowModel: getFilteredRowModel(),
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        onColumnFiltersChange: setColumnFilters,
        onGlobalFilterChange: setGlobalFilter,
        onRowSelectionChange: setRowSelection,
        globalFilterFn: (row, columnId, filterValue) => {
            const searchValue = filterValue.toLowerCase();
            return Object.values(row.original).some((value) =>
                String(value).toLowerCase().includes(searchValue)
            )
        },
        state: {
            columnFilters,
            globalFilter,
            rowSelection
        },
        initialState: {
            columnVisibility: {
                _id: false,
                thumbUrl: false,
                updatedAt: false,
                updatedBy: false
            }
        }
    })

    return (
        <>

            <div className={cn(className, "w-full")}>
                {variant === 'all' &&

                    <div className="flex items-center py-4">
                        <UpsertProduct>
                            <Button className="px-6"><Plus /></Button>
                        </UpsertProduct>
                        <Input
                            placeholder="Buscar em todas as colunas"
                            value={globalFilter ?? ""}
                            onChange={(e) => setGlobalFilter(e.target.value)}
                            className="max-w-sm"
                        />
                        <SelectHiddenColumns table={table} />
                    </div>
                }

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

const Actions = ({ product }: { product: Product }) => {

    const { invalidateQueries } = useQueryClient()
    const { mutateAsync: safeDeleteFn } = useMutation({ mutationFn: safeDelete })

    const handleSafeDeleteProduct = (_id: string) => {
        const subscribe = safeDeleteFn(_id)
        toast.promise(subscribe, { loading: 'Excluindo material', success: 'Material excluído com sucesso' })
        invalidateQueries({ queryKey: [QUERY_KEY.getProducts] })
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
                <UpsertProduct product={product}>
                    <DropdownMenuItem onSelect={(event) => { event.preventDefault() }}>
                        <Edit />Editar
                    </DropdownMenuItem>
                </UpsertProduct>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleSafeDeleteProduct(product._id)}><Trash />Delete</DropdownMenuItem>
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


export { ViewProducts }