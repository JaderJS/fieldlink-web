import { Button } from "@/components/ui/button"
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Property } from "@/functions/properties"
import { useQuery } from "@tanstack/react-query"
import { ColumnDef, flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { UpsertOneGroup } from "./upsert.group.inproperty"

const columns: ColumnDef<any>[] = [
    {
        accessorKey: 'id'
    }
]

const ViewGroups = ({ property }: { property: Property }) => {
    const { data } = useQuery<any[]>({ queryKey: ['get-all-groups-in-property'], initialData: [] })
    const table = useReactTable({ data: data, columns, getCoreRowModel: getCoreRowModel() })

    return (
        <>
            {/* <UpsertOneGroup>
                <Button>NEW</Button>
            </UpsertOneGroup> */}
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
            </Table>
        </>
    )
}

export { ViewGroups }