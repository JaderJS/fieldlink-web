'use client'

import { QUERY_KEY } from "@/core/keys"
import { getTransactions, ResponseGetTransactions, Transaction } from "@/functions/transactions"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { TableCustom, TableData } from "../tables/table.custom"
import { ColumnDef, getCoreRowModel, getExpandedRowModel, getFilteredRowModel, getGroupedRowModel, getPaginationRowModel, GroupingState, useReactTable } from "@tanstack/react-table"
import { formatToBRL } from "@/functions/utils"
import { format, formatDistanceToNow as now, parseISO } from 'date-fns'
import { ptBR } from "date-fns/locale"
import { Badge } from "../ui/badge"
import { getColorBgByFirstLetter } from "../utils"
import { useEffect, useState } from "react"
import { Input } from "../ui/input"
import { z } from "zod"
import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import debounce from 'lodash.debounce'
import { Button } from "../ui/button"
import { DEFAULT_TRANSACTION } from "./utils"
import { Actions } from "../tables/actions"

const ViewTransactions = ({ transactions }: { transactions: Transaction[] }) => {

    const [grouping, setGrouping] = useState<GroupingState>([])
    const queryClient = useQueryClient()

    const dataByMonth = (transactions: Transaction[]) => {
        return transactions.reduce((acc, transaction) => {
            const month = format(transaction.month, 'MM/yyyy', { locale: ptBR })
            if (!acc[month]) {
                acc[month] = []
            }
            acc[month].push(transaction)
            return acc
        }, {} as Record<string, Transaction[]>)
    }

    const handleUpsert = (data: Date | string | number | boolean, _id: string, key: string) => {
        (debounce(() => {
            console.log(data)
        }, 1000))()
    }


    const columns: ColumnDef<Transaction>[] = [
        // {
        //     id: "month",
        //     header: "Mês",
        //     accessorFn: (row) => format(parseISO(row.updatedAt.toString()), "MMMM yyyy", { locale: ptBR }),
        //     cell: ({ row }) => <span>{row.getValue("month")}</span>,
        // },
        { accessorKey: 'type', header: "Tipo", cell: ({ row }) => <Badge className={getColorBgByFirstLetter(row.original.type)}>{row.original.type}</Badge> },
        { accessorKey: 'title', cell: ({ row }) => <span>{row.original.title}</span> },
        {
            accessorKey: 'amount',
            cell: ({ getValue, row, column, table }) => {
                const [value, setValue] = useState<string>(getValue() as string)
                const onBlur = () => {
                    table.options.meta?.updateData(row.index, column.id, value)
                }
                return (
                    <Input value={value} onChange={e => setValue(e.target.value)} onBlur={onBlur} />
                )
            }
        },
        {
            id: 'Editado por?',
            accessorFn: (row) => ({ name: row.updatedBy.name, avatarUrl: row.updatedBy.avatarUrl }),
            cell: ({ getValue }) => <span>{getValue<{ avatarUrl: string, name: string }>().name}</span>
        },
        {
            id: 'actions',
            header: 'Opções',
            cell: ({ row }) => <Actions row={row} />
        }
    ]

    const table = useReactTable({
        data: transactions,
        columns: columns,
        onGroupingChange: setGrouping,
        getExpandedRowModel: getExpandedRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getCoreRowModel: getCoreRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        state: {
            grouping,
        },
        meta: {
            updateData: (rowIndex, columnId, value) => {
                const data = queryClient.getQueryData<ResponseGetTransactions>([QUERY_KEY.adm.getTransactions])
                console.log(data)
                console.log(rowIndex, columnId, value)
            }
        }
    })

    const addNewRow = () => {
        const data = queryClient.getQueryData<ResponseGetTransactions>([QUERY_KEY.adm.getTransactions])
        if (!data) {
            return
        }
        const updatedData = {
            ...data, company: {
                ...data.company,
                transactions: [DEFAULT_TRANSACTION, ...data.company.transactions],
            },
        }
        queryClient.setQueryData([QUERY_KEY.adm.getTransactions], updatedData)
    }

    return (
        <>
            <Button onClick={addNewRow}>+</Button>
            <TableData key={transactions.length} table={table} columns={columns} />
        </>
    )
}

export { ViewTransactions }