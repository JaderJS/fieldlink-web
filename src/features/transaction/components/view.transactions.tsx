import { getTransactions, Transaction, upsertTransaction } from "@/functions/transactions"
import { getCoreRowModel, useReactTable, GroupingState, getExpandedRowModel, getPaginationRowModel, ExpandedState, getSortedRowModel } from "@tanstack/react-table"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { columns } from "../services/columns"
import { useState } from "react"
import { getGroupedRowModel } from "@tanstack/react-table"
import { getFilteredRowModel } from "@tanstack/react-table"
import { QUERY_KEY } from "@/core/keys"
import { SortingState } from "@tanstack/react-table"
import { useLocalStorage } from 'usehooks-ts'
import { DEFAULT } from "../services/functions"
import { RenderTable, SkeletonTable } from "@/components/global/table"
import { SubComponent } from "../services/cells"

const ViewTransactions = ({ transactions }: { transactions?: Transaction[] }) => {

    const queryClient = useQueryClient()

    const [value, setValue, removeValue] = useLocalStorage<{ grouping?: any, expanded?: any, sorting?: any }>('table-transactions', {})

    const { data, isFetched } = useQuery({
        queryKey: [QUERY_KEY.adm.getTransactions],
        queryFn: getTransactions,
        select: (data) => data.transactions.filter(({ isDelete }) => !isDelete),
        initialData: { transactions: transactions ?? [] },
        enabled: !transactions,
    })

    const { mutateAsync: upsertTransactionFn } = useMutation({
        mutationFn: upsertTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const [globalFilter, setGlobalFilter] = useState<string>("")
    const [grouping, setGrouping] = useState<GroupingState>(value.grouping || [])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 50 })
    const [expanded, setExpanded] = useState<ExpandedState>(value.expanded || {})
    const [sorting, setSorting] = useState<SortingState>(value.sorting || [])

    const table = useReactTable<Transaction>({
        data,
        columns,
        getRowId: (row) => String(row.id),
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
        onSortingChange: (updater) => {
            setSorting((prev) => {
                const newSorting = typeof updater === 'function' ? updater(prev) : updater
                setValue((prev) => ({ ...prev, sorting: newSorting }))
                return newSorting
            })
        },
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
                upsertTransactionFn(DEFAULT)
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