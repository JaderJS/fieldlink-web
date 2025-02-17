'use client'

import { QUERY_KEY } from "@/core/keys"
import { Archive, getArchives } from "@/functions/archives"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { ExpandedState, getCoreRowModel, getExpandedRowModel, getFilteredRowModel, getGroupedRowModel, getPaginationRowModel, getSortedRowModel, GroupingState, SortingState, useReactTable } from "@tanstack/react-table"
import { ReactNode, useEffect, useState } from "react"
import { columns } from "./columns.archives"
import { RenderTable } from "../global/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { UpsertArchive } from "./upsert.archive"
import { cn } from "@/lib/utils"

const ViewArchives = () => {

    const { data } = useQuery({
        queryKey: [QUERY_KEY.getArchives],
        queryFn: getArchives,
        select: data => data.archives,
    })

    return (
        <>
            {Array.isArray(data) && <ViewArchivesWithOutQuery archives={data} />}
        </>
    )
}

const ViewArchivesWithOutQuery = ({ archives: data, children, className }: { archives: Archive[], children?: ReactNode, className?: string }) => {

    const queryClient = useQueryClient()

    const [showModal, setShoModal] = useState(false)

    const [globalFilter, setGlobalFilter] = useState<string>("")
    const [grouping, setGrouping] = useState<GroupingState>([])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
    const [expanded, setExpanded] = useState<ExpandedState>({})
    const [sorting, setSorting] = useState<SortingState>([])

    const table = useReactTable<Archive>({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        onGroupingChange: setGrouping,
        getExpandedRowModel: getExpandedRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        onGlobalFilterChange: setGlobalFilter,
        onSortingChange: setSorting,
        getRowCanExpand: (row) => true,
        onPaginationChange: setPagination,
        onExpandedChange: setExpanded,
        globalFilterFn: (row, columnId, filterValue) => {
            const searchValue = filterValue.toLowerCase();
            return Object.values(row.original).some((value) =>
                String(value).toLowerCase().includes(searchValue)
            )
        },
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
                setShoModal(true)
            }
        }
    })
    const mutate = queryClient.getQueryData(['upsert-archive'])
    useEffect(() => {
        if (mutate) {
            setShoModal(false)
            queryClient.setQueryData(['upsert-archive'], false)
        }
    }, [mutate])

    return (
        <div className={cn(className)}>
            <Dialog open={showModal} onOpenChange={setShoModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle />
                        <DialogDescription />
                    </DialogHeader>
                    {children}
                    <DialogFooter>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <RenderTable table={table} columns={columns} />
        </div>
    )
}

export { ViewArchives, ViewArchivesWithOutQuery }