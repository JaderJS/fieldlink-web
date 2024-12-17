import { MoreHorizontal, Search, Trash } from "lucide-react"
import { Button } from "../ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu"
import Link from "next/link"
import { CoreRow, Row, RowData } from "@tanstack/react-table"


interface ActionProps<T> {
    row: T
    onDelete?: (data: T) => void
}

const Actions = <T,>({ row, onDelete, ...props }: ActionProps<T>) => {

    const deleteRow = () => {
        onDelete?.(row)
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
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => deleteRow()}>Delete<Trash /></DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export { Actions }