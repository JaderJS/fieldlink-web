import { createOneTransaction, Transaction } from "@/functions/transactionsv2"
import { cn } from "@/lib/utils"
import { Table as ITable, ColumnDef, flexRender, getCoreRowModel, useReactTable, TableMeta, GroupingState, getExpandedRowModel, getPaginationRowModel } from "@tanstack/react-table"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"
import { Button } from "../ui/button"
import { FooterTable, SelectHiddenColumns } from "./table.transactions"
import { Input } from "../ui/input"
import { UpsertTransactions } from "./upsert.transactions"
import { useMutation } from "@tanstack/react-query"
import { DEFAULT, UpsertTransactionSchema } from "./functions"
import { columns } from "./columns"
import { useState } from "react"
import { ArrowDown, ArrowUp, ChevronsUpDown, Group, Ungroup } from "lucide-react"
import { getGroupedRowModel } from "@tanstack/react-table"
import { getFilteredRowModel } from "@tanstack/react-table"

export type CustomTableMeta<T> = TableMeta<T> & {
    onAddRow?: (row: Partial<T>) => void
    onChange?: (id: number, data: Partial<T>) => void
}

const ViewTransactions = ({ transactions }: { transactions: Transaction[] }) => {
    const { mutateAsync: createOneTransactionFn } = useMutation({ mutationFn: createOneTransaction })
    const [grouping, setGrouping] = useState<GroupingState>([])
    const [pagination, setPagination] = useState({
        pageIndex: 0,
        pageSize: 20
    })
    const table = useReactTable<Transaction>({
        data: transactions,
        columns,
        getCoreRowModel: getCoreRowModel(),
        onGroupingChange: setGrouping,
        getExpandedRowModel: getExpandedRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        state: {
            grouping,
            pagination
        },
        meta: {
            onAddRow: (row: Partial<Transaction>) => {
                createOneTransactionFn(DEFAULT)
            },
            onChange: (id, data) => {
            }
        } as CustomTableMeta<Transaction>
    })

    return (
        <div className="p-2">
            <DefaultTable table={table} columns={columns} />
            {/* <UpsertTransactions /> */}
        </div>
    )
}

const DefaultTable = <T,>({ table, columns, className }: { columns: ColumnDef<T>[], table: ITable<T> & { options: { meta?: CustomTableMeta<T> } }, className?: string }) => {

    return (
        <div className={cn(className, "w-full")}>

            <div className="flex items-center py-4">
                <Input
                    placeholder="Buscar em todas as colunas"
                    // value={globalFilter ?? ""}
                    // onChange={(e) => setGlobalFilter(e.target.value)}
                    className="max-w-sm"
                />
                <Button onClick={() => table.options.meta?.onAddRow?.({}) as any}>+</Button>
                <SelectHiddenColumns table={table} />
            </div>
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead key={header.id}>
                                            {header.isPlaceholder ? null : (
                                                <>
                                                    {header.column.getCanGroup() ? (
                                                        <>
                                                            {
                                                                header.column.getCanGroup() && <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={header.column.getToggleGroupingHandler()}
                                                                >
                                                                    {header.column.getIsGrouped()
                                                                        ? <><Group /><span className="">({header.column.getGroupedIndex()})</span></>
                                                                        : <Ungroup />}
                                                                </Button>
                                                            }
                                                        </>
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
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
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
            <Button variant="link" onClick={() => table.options.meta?.onAddRow?.({})}>+ adicionar</Button>
            <FooterTable table={table} />
        </div>
    )
}

export { ViewTransactions }