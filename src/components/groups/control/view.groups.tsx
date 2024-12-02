import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Property } from "@/functions/properties"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { UpsertOneGroup } from "./upsert.group.inproperty"
import { deleteOneGroup, getAllGroups, GroupsProps } from "@/functions/groups"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { getColorBgByFirstLetter, getColorByFirstLetter } from "@/components/utils"
import { ArrowUpDown, MoreHorizontal, Trash } from "lucide-react"
import { formatDistanceToNow as now } from 'date-fns'
import { ptBR } from "date-fns/locale"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useParams, useSearchParams } from "next/navigation"
import { toast } from "sonner"


const ViewGroups = ({ property }: { property: Property }) => {
    const { data } = useQuery({ queryKey: ['get-all-groups-in-property', { property_id: property._id }], queryFn: getAllGroups, initialData: { groups: [] } })
    console.log(data)
    const columns: ColumnDef<GroupsProps>[] = [
        {
            accessorKey: 'id'
        },
        {
            accessorKey: 'name'
        },
        {
            accessorKey: 'type',
            cell: ({ row }) => (
                <Badge className={cn(getColorBgByFirstLetter(row.getValue('type')))}>{row.getValue('type')}</Badge>
            )
        },
        {
            accessorKey: 'description'
        },
        {
            accessorKey: 'updatedAt',
            header: ({ column }) => (
                <Button variant="ghost" onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}>
                    Ultima modificação <ArrowUpDown />
                </Button>
            ),
            cell: ({ row }) => (
                <div>
                    {now(row.getValue('updatedAt'), { locale: ptBR })}
                </div>
            )
        },
        {
            id: 'actions',
            accessorKey: 'actions',
            enableHiding: true,
            cell: ({ row }) => <Actions group_id={row.original._id} />
        }
    ]
    const table = useReactTable({ data: data?.groups, columns, getCoreRowModel: getCoreRowModel() })


    return (
        <>
            <div className="w-full">
                <div className="flex items-center py-4">
                    <UpsertOneGroup property={property}>
                        <Button>NEW</Button>
                    </UpsertOneGroup>
                </div>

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
                                    <TableRow key={row.id} >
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
                <div className="flex items-center justify-end space-x-2 py-4">
                    <div className="flex-1 text-sm text-muted-foreground">
                        {table.getFilteredSelectedRowModel().rows.length} de{" "}
                        {table.getFilteredRowModel().rows.length} linha(s) selecionadas.
                    </div>
                </div>
            </div>
        </>
    )
}

const Actions = ({ group_id }: { group_id: string }) => {

    const { _id: property_id } = useParams<{ _id: string }>()
    const { invalidateQueries } = useQueryClient()
    const { mutateAsync: deleteOneGroupFn } = useMutation({ mutationFn: deleteOneGroup })

    const handleDeleteOneGroup = ({ property_id, group_id }: { property_id: string, group_id: string }) => {
        const subscribe = deleteOneGroupFn({ property_id, group_id })
        toast.promise(subscribe, { loading: 'Excluindo grupo', success: 'Grupo excluído com sucesso' })
        invalidateQueries({ queryKey: ['property', property_id] })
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
                <DropdownMenuLabel >Actions</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => handleDeleteOneGroup({ property_id, group_id })}>Delete<Trash /></DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export { ViewGroups }