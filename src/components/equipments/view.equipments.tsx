'use client'

import { QUERY_KEY } from "@/core/keys"
import { Equipment, getEquipments } from "@/functions/equipment"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { getExpandedRowModel, getGroupedRowModel, getPaginationRowModel, getSortedRowModel } from "@tanstack/react-table"
import { getFilteredRowModel } from "@tanstack/react-table"
import { getCoreRowModel } from "@tanstack/react-table"
import { ExpandedState, SortingState, useReactTable } from "@tanstack/react-table"
import { GroupingState } from "@tanstack/react-table"
import { useState } from "react"
import { useLocalStorage } from "usehooks-ts"
import { columns } from "./columns"
import { RenderTable, SkeletonTable } from "../global/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { UpsertEquipment } from "./upsert.equipment"
import { Button } from "../ui/button"
import { Station } from "@/functions/stations"

interface ViewEquipmentsProps {
    station?: Station
    equipments?: Equipment[]
}

const ViewEquipments = ({ equipments, station }: ViewEquipmentsProps) => {

    const { data, isFetched, refetch } = useQuery({
        queryKey: [QUERY_KEY.adm.getEquipments, { station: { id: station?.id } }],
        queryFn: getEquipments,
        select: data => data.equipments,
        initialData: { equipments: [] },
    })

    const queryClient = useQueryClient()

    const [show, setShow] = useState(false)
    const [value, setValue, removeValue] = useLocalStorage<{ grouping?: any, expanded?: any }>('table-equipments', {})

    const [globalFilter, setGlobalFilter] = useState<string>("")
    const [grouping, setGrouping] = useState<GroupingState>(value.grouping || [])
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })
    const [expanded, setExpanded] = useState<ExpandedState>(value.expanded || {})
    const [sorting, setSorting] = useState<SortingState>([])

    const table = useReactTable<Equipment>({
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
                        <DialogTitle>Equipamento</DialogTitle>
                        <DialogDescription>Você está inserindo o equipamento no(a) {station?.property.title}</DialogDescription>
                    </DialogHeader>
                    {!!station?.id && <UpsertEquipment
                        insertInStations={[station.id]}
                        onSubmit={() => {
                            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getEquipments] })
                            setShow(false)
                        }}
                    />}

                </DialogContent>

            </Dialog>

            <RenderTable table={table} columns={columns} />
        </>
    )

}

export { ViewEquipments }