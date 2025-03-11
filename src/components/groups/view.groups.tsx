'use client'

import { useLocalStorage } from "usehooks-ts"
import { RenderTable } from "../global/table"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"
import { useState } from "react"
import { ExpandedState, getExpandedRowModel, getPaginationRowModel, getSortedRowModel, GroupingState, SortingState } from "@tanstack/react-table"
import { useReactTable } from "@tanstack/react-table"
import { getCoreRowModel } from "@tanstack/react-table"
import { getGroupedRowModel } from "@tanstack/react-table"
import { getFilteredRowModel } from "@tanstack/react-table"
import { getGroups, Group } from "@/functions/groups"
import { columns } from "./columns"
import { Station } from "@/functions/stations"
import { UpsertGroup } from "./upsert.group"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"


interface ViewGroupsProps {
    station?: Station
}

const ViewGroups = ({ station }: ViewGroupsProps) => {

    const queryClient = useQueryClient()

    const { data } = useQuery({
        queryKey: [QUERY_KEY.adm.getGroups, { station: { id: station?.id } }],
        queryFn: getGroups,
        select: data => data.groups,
        initialData: { groups: [] },
    })

    const [show, setShow] = useState(false)
    const [value, setValue, removeValue] = useLocalStorage<{ grouping?: any, expanded?: any }>('table-groups', {})

    const [globalFilter, setGlobalFilter] = useState<string>("")
    const [grouping, setGrouping] = useState<GroupingState>(value.grouping || [])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
    const [expanded, setExpanded] = useState<ExpandedState>(value.expanded || {})
    const [sorting, setSorting] = useState<SortingState>([])

    const table = useReactTable<Group>({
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
            }
        },
        meta: {
            addRow: () => {
                setShow(true)
            }
        }
    })

    return (
        <>
            <Dialog open={show} onOpenChange={setShow}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle />
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <UpsertGroup insertInStation={{ id: station?.id }} onSubmit={() => {
                        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getGroups] })
                    }} />
                </DialogContent>
            </Dialog>
            <RenderTable table={table} columns={columns} />
        </>
    )
}

export { ViewGroups }