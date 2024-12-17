'use client'

import { Column, ColumnDef, flexRender, getCoreRowModel, Table as TableProps, useReactTable } from "@tanstack/react-table"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "../ui/button"
import { useState } from "react"
import { cn } from "@/lib/utils"
import { ChevronsUpDown, Expand, Group, Plus, Ungroup } from "lucide-react"
import { Input } from "../ui/input"
import { COLUMNS, DATA } from "./utils"
import { faker } from "@faker-js/faker"

const defaultColumn: Partial<ColumnDef<any, unknown>> = {
    maxSize: 400,
    cell: () => <span>CELL</span>,
    header: () => <span>HEADER</span>,
}

const TableCustom = () => {
    const [data, setData] = useState<any[]>(DATA)

    const [columns, setColumns] = useState<ColumnDef<any>[]>([
        ...COLUMNS,
        {
            id: 'addNewRow',
            header: () => (
                <Button
                    variant='ghost'
                    size="icon"
                    onClick={() => setColumns((prev) => {
                        const lastColumn = prev[prev.length - 1]
                        const newColumns = prev.slice(0, prev.length - 1)
                        return [
                            ...newColumns,
                            { accessorKey: faker.word.sample() },
                            lastColumn
                        ];
                    })}
                >
                    <Plus />
                </Button>
            )
        }
    ])


    console.log(DATA, COLUMNS)

    const table = useReactTable({
        data: data,
        columns: columns,
        getCoreRowModel: getCoreRowModel(),
    })

    return (
        <div className="flex overflow-x-auto">
            <div className="flex-[1_1_auto] p-4">
                <TableData table={table} columns={columns} />
            </div>
        </div>
    )
}

interface TableDataProps<T> {
    table: TableProps<T>;
    columns: ColumnDef<T>[];
}

const TableData = <T,>({ table, columns }: TableDataProps<T>) => {

    const { getHeaderGroups, getRowModel } = table

    return (
        <main className="w-full">
            <div className="flex items-center py-4 gap-x-4">

            </div>

            <div className="rounded-md border overflow-x-auto">
                <Table>
                    <TableHeader>
                        {getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder ? null : (
                                                <>
                                                    {header.column.getCanGroup() ? (
                                                        <Button
                                                            variant="ghost"
                                                            onClick={header.column.getToggleGroupingHandler()}
                                                        >
                                                            {header.column.getIsGrouped()
                                                                ? <><Group /><span className="">({header.column.getGroupedIndex()})</span></>
                                                                : <Ungroup />}
                                                        </Button>
                                                    ) : null}
                                                    {flexRender(header.column.columnDef.header, header.getContext())}
                                                </>
                                            )}
                                        </TableHead>
                                    )
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {getRowModel().rows?.length ? (
                            getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && "selected"}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell
                                            key={cell.id}
                                            className={
                                                cn(
                                                    cell.getIsGrouped() && 'bg-muted',
                                                    cell.getIsAggregated() && 'bg-muted-foreground/10',
                                                    cell.getIsPlaceholder() && 'bg-muted/10'
                                                )
                                            }
                                        >
                                            {cell.getIsGrouped() ? (
                                                // If it's a grouped cell, add an expander and row count
                                                <>
                                                    <Button
                                                        variant="ghost"
                                                        onClick={row.getToggleExpandedHandler()}
                                                    >
                                                        <ChevronsUpDown />
                                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}{' '}
                                                        ({row.subRows.length})
                                                    </Button>
                                                </>
                                            ) : cell.getIsAggregated() ? (
                                                flexRender(
                                                    cell.column.columnDef.aggregatedCell ??
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )
                                            ) : cell.getIsPlaceholder() ? null : (
                                                flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )
                                            )}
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
            <FooterTable table={table} />

        </main>
    )
}



const FooterTable = <T,>({ table }: { table: TableProps<T> }) => {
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

export { TableCustom, TableData, FooterTable }