'use client'

import { getProperties, Property } from "@/functions/properties"
import { useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query"
import { getCoreRowModel, getFilteredRowModel, useReactTable, Table as ITable, getPaginationRowModel, VisibilityState, SortingState, GroupingState, ExpandedState, getExpandedRowModel } from "@tanstack/react-table"
import { useState } from "react"
import { getSortedRowModel } from "@tanstack/react-table"
import { QUERY_KEY } from "@/core/keys"
import { getGroupedRowModel } from "@tanstack/react-table"
import { useLocalStorage } from "usehooks-ts"
import { RenderTable, SkeletonTable } from "../global/table"
import { columns } from "./columns"
import { getStations, Station } from "@/functions/stations"
import { DialogUpsertStation } from "./view.station"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { Edit } from "lucide-react"
import { UpsertStation } from "./upsert.station"
import { Button } from "../ui/button"
import { DEFAULT_STATION_SCHEMA } from "./functions"

const ViewStations = ({ stations }: { stations?: Station[] }) => {

    const { data, isFetched } = useQuery({
        queryKey: [QUERY_KEY.getStations],
        queryFn: getStations,
        select: data => data.stations,
        initialData: { stations: stations ?? [] }
    })
    const [value, setValue, removeValue] = useLocalStorage<{ grouping?: any, expanded?: any, sorting?: SortingState }>('table-stations', {})

    const [globalFilter, setGlobalFilter] = useState<string>("")
    const [grouping, setGrouping] = useState<GroupingState>(value.grouping || [])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
    const [expanded, setExpanded] = useState<ExpandedState>(value.expanded || {})
    const [sorting, setSorting] = useState<SortingState>(value.sorting || [])

    const [showNewStation, setShowNewStation] = useState(false)

    const table = useReactTable<Station>({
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
            }
        },
        meta: {
            addRow: () => {
                setShowNewStation(() => true)
            }
        }
    })

    return (
        <>
            <Dialog open={showNewStation} onOpenChange={setShowNewStation}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Estação</DialogTitle>
                        <DialogDescription />
                    </DialogHeader>
                    <UpsertStation setShow={setShowNewStation} />
                </DialogContent>
            </Dialog>
            {isFetched && <RenderTable table={table} columns={columns} />}
            {!isFetched && <SkeletonTable />}
        </>
    )
}

export { ViewStations }