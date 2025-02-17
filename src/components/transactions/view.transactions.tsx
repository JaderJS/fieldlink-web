import { createOneTransaction, getTransactions, Transaction } from "@/functions/transactionsv2"
import { getCoreRowModel, useReactTable, GroupingState, getExpandedRowModel, getPaginationRowModel, ExpandedState, getSortedRowModel } from "@tanstack/react-table"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { DEFAULT, UpsertTransactionSchema } from "./functions"
import { columns } from "./columns"
import { useEffect, useState } from "react"
import { getGroupedRowModel } from "@tanstack/react-table"
import { getFilteredRowModel } from "@tanstack/react-table"
import { QUERY_KEY } from "@/core/keys"
import { RenderTable, SkeletonTable } from "../global/table"
import { SubComponent } from "./cells"
import { SortingState } from "@tanstack/react-table"
import { useLocalStorage } from 'usehooks-ts'

const ViewTransactions = ({ transactions }: { transactions?: Transaction[] }) => {

    const queryClient = useQueryClient()
    const [value, setValue, removeValue] = useLocalStorage<{ grouping?: any, expanded?: any }>('table-transactions', {})
    const { data, isLoading, isFetched } = useQuery({
        queryKey: [QUERY_KEY.adm.getTransactions],
        queryFn: getTransactions,
        initialData: { transactions: transactions ?? [] },
        enabled: !transactions,
        select: (data) => data.transactions
    })

    const { mutateAsync: createOneTransactionFn } = useMutation({
        mutationFn: createOneTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const [globalFilter, setGlobalFilter] = useState<string>("")
    const [grouping, setGrouping] = useState<GroupingState>(value.grouping || [])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 })
    const [expanded, setExpanded] = useState<ExpandedState>(value.expanded || {})
    const [sorting, setSorting] = useState<SortingState>([])

    const table = useReactTable<Transaction>({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        getExpandedRowModel: getExpandedRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onGroupingChange: (updater) => {
            setGrouping((prevGrouping) => {
                const newGrouping = typeof updater === "function" ? updater(prevGrouping) : updater
                setValue((prev) => ({ ...prev, grouping: newGrouping }))
                return newGrouping
            })
        },
        onGlobalFilterChange: setGlobalFilter,
        onSortingChange: setSorting,
        getRowCanExpand: (row) => true,
        onPaginationChange: setPagination,
        onExpandedChange: (updater) => {
            setExpanded((prev) => {
                const newExpanded = typeof updater === "function" ? updater(prev) : updater
                setValue((prev) => ({ ...prev, expanded: newExpanded }))
                return newExpanded
            })
        },
        globalFilterFn: (row, columnId, filterValue) => {
            const searchValue = filterValue.toLowerCase();
            return Object.values(row.original).some((value) =>
                String(value).toLowerCase().includes(searchValue)
            )
        },
        autoResetExpanded: false,
        autoResetPageIndex: false,
        state: {
            grouping,
            pagination,
            globalFilter,
            expanded,
            sorting,
        },
        initialState: {
            columnVisibility: {
                updatedBy_nickname: false
            }
        },
        meta: {
            addRow: () => {
                createOneTransactionFn(DEFAULT)
            }
        }
    })


    return (
        <>
            {isFetched && <RenderTable table={table} columns={columns} subComponent={SubComponent} />}
            {!isFetched && <SkeletonTable />}
        </>
    )
}

export { ViewTransactions }