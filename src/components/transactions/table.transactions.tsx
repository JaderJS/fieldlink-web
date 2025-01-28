import { cn } from "@/lib/utils"
import { Calendar } from "../ui/calendar"
import { InputCalendar } from "../global/calendar"
import { format, formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Button } from "../ui/button"
import { Column, Row, Table } from "@tanstack/react-table"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { ChevronDown } from "lucide-react"
import { Badge } from "../ui/badge"
import { CustomTableMeta } from "./view.transactions"
import { Transaction, updateTransaction } from "@/functions/transactionsv2"
import { Switch } from "../ui/switch"
import { ChangeEvent, useState } from "react"
import { Input } from "../ui/input"
import { MultiSelect } from "../ui/multi-select"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select"
import { useMutation } from "@tanstack/react-query"
import Link from "next/link"

interface DefaultCellProps<T> {
    getValue: Function
    row: Row<T>
    column: Column<T>
    table: Table<T> & { options: { meta?: CustomTableMeta<T> } }
}

const CellIndex = <T,>({ getValue, row }: DefaultCellProps<T>) => {
    return (
        <div className="flex group p-1 gap-x-2 justify-center items-center">
            <span>{getValue()}</span>
            <Button className="opacity-0 group-hover:opacity-80 m-0 p-1 h-auto text-xs rounded-sm" asChild>
                <Link href={`/transaction/${getValue()}`}>Abrir</Link>
            </Button>
        </div>
    )
}

const CellTitle = <T,>({ getValue, row, table }: DefaultCellProps<T>) => {
    const [value, setValue] = useState(getValue())
    const [isEditing, setIsEditing] = useState(false)
    const transaction = row.original as Transaction
    const { mutateAsync: updateTransactionFn } = useMutation({ mutationFn: (body: any) => updateTransaction(transaction.id, body) })

    const onBlur = (e: ChangeEvent<HTMLInputElement>) => {
        updateTransactionFn({ title: value })
        // table.options?.meta?.onChange?.(row.index, row.original)
        setIsEditing(false)
    }

    const onChange = (e: ChangeEvent<HTMLInputElement>) => {
        setValue(e.target.value)
    }

    return (
        <div className="cursor-pointer" onClick={() => setIsEditing(true)}>
            {isEditing ? <Input
                className="max-w-sm"
                autoFocus
                onBlur={onBlur}
                onChange={onChange}
                value={value}
            /> :
                <span>{value}</span>
            }
        </div>
    )
}

const CellSwitch = <T,>({ getValue, row, table }: DefaultCellProps<T>) => {
    const [value, setValue] = useState<boolean>(getValue())
    const transaction = row.original as Transaction
    const { mutateAsync: updateBilledFn } = useMutation({ mutationFn: (body: any) => updateTransaction(transaction.id, body) })

    const onCheckedChange = () => {
        updateBilledFn({ billed: !value })
        setValue((prev) => !prev)
        table.options?.meta?.onChange?.(row.index, row.original)
    }

    return (
        <Switch defaultChecked={value} onCheckedChange={onCheckedChange} checked={value} />
    )
}

const CellLastUpdatedBy = <T,>({ getValue, row, table }: DefaultCellProps<T>) => {
    const value = getValue()
    return (
        <span>{value}</span>
    )
}

const CellLastUpdatedAt = <T,>({ getValue, row, table }: DefaultCellProps<T>) => {
    const value = getValue() as string
    const formatted = formatDistanceToNow(value, { locale: ptBR })

    return (
        <span>{formatted}</span>
    )
}

const CellMoney = <T,>({ getValue, row, table }: DefaultCellProps<T>) => {
    const [value, setValue] = useState<number>(getValue())
    const [isEditing, setIsEditing] = useState(false)

    const transaction = row.original as Transaction
    const { mutateAsync: updateTransactionFn } = useMutation({ mutationFn: (body: any) => updateTransaction(transaction.id, body) })

    const onBlur = (e: ChangeEvent<HTMLInputElement>) => {
        updateTransactionFn({ value })
        // table.options.meta?.onChange?.(row.index, {})
        setIsEditing(false)
    }

    return (
        <div className="cursor-pointer" onClick={() => setIsEditing(true)}>
            {isEditing ? <Input type="number" autoFocus onChange={(e) => setValue(Number(e.target.value))} onBlur={onBlur} value={value} /> :
                <span className={cn(value < 0 && 'text-red-700', value > 0 && 'text-emerald-800')}>{value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>}
        </div>
    )
}

const CellSelect = <T,>({ getValue, row, table }: DefaultCellProps<T>) => {
    const [value, setValue] = useState<'INPUT' | 'OUTPUT'>(getValue())

    const transaction = row.original as Transaction
    const { mutateAsync: updateBilledFn } = useMutation({ mutationFn: (body: any) => updateTransaction(transaction.id, body) })

    const onChange = (value: string) => {
        setValue(value as any)
        updateBilledFn({ type: value })
        table.options.meta?.onChange?.(row.index, {})
    }

    return (
        <Select defaultValue={value} onValueChange={onChange}>
            <SelectTrigger
                className={cn('dark:text-black', value === 'INPUT' && "bg-emerald-300", value === 'OUTPUT' && "bg-red-300")}
            >
                <SelectValue placeholder="Tipo?" />
            </SelectTrigger>
            <SelectContent>
                <SelectGroup>
                    <SelectLabel>Tipo?</SelectLabel>
                    <SelectItem value="INPUT">Entrada</SelectItem>
                    <SelectItem value="OUTPUT">Saida</SelectItem>
                </SelectGroup>
            </SelectContent>
        </Select>
    )
}

const CellDate = <T,>({ getValue, row, table }: DefaultCellProps<T>) => {
    const [value, setValue] = useState<Date>(getValue())

    const transaction = row.original as Transaction
    const { mutateAsync: updateBilledFn } = useMutation({ mutationFn: (body: any) => updateTransaction(transaction.id, body) })

    const onChange = (date: Date) => {
        updateBilledFn({ fromAt: date })
        setValue(date)
    }

    return (
        <InputCalendar value={value} onChange={onChange} />
    )
}

const SelectHiddenColumns = <T,>({ table }: { table: Table<T> }) => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="outline" className="ml-auto">
                    Columns <ChevronDown />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {table
                    .getAllColumns()
                    .filter((column) => column.getCanHide())
                    .map((column) => {
                        return (
                            <DropdownMenuCheckboxItem
                                key={column.id}
                                className="capitalize"
                                checked={column.getIsVisible()}
                                onCheckedChange={(value) =>
                                    column.toggleVisibility(!!value)
                                }
                            >
                                {column.id}
                            </DropdownMenuCheckboxItem>
                        )
                    })}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

const FooterTable = <T,>({ table }: { table: Table<T> }) => {
    return (
        <div className="flex items-center justify-end space-x-2 py-4">
            <div className="flex-1 text-sm text-muted-foreground">
                {table.getFilteredSelectedRowModel().rows.length} de{" "}
                {table.getFilteredRowModel().rows.length} linha(s) selecionadas.
            </div>
            <div className="space-x-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.previousPage()}
                    disabled={!table.getCanPreviousPage()}
                >
                    Anterior
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => table.nextPage()}
                    disabled={!table.getCanNextPage()}
                >
                    Proximo
                </Button>
            </div>
        </div>
    )
}

export { CellIndex, CellTitle, CellSwitch, CellMoney, CellSelect, CellLastUpdatedBy, CellLastUpdatedAt, CellDate, SelectHiddenColumns, FooterTable }