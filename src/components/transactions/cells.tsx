'use client'
import { cn } from "@/lib/utils"
import { Calendar } from "../ui/calendar"
import { InputCalendar } from "../global/calendar"
import { format, formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Button } from "../ui/button"
import { Column, Row, Table } from "@tanstack/react-table"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { ChevronDown, ChevronsUpDown, ChevronUp, MoreHorizontal, Trash } from "lucide-react"
import { Badge } from "../ui/badge"
import { Transaction, updateTransaction, upsertTransactionPeriod } from "@/functions/transactionsv2"
import { Switch } from "../ui/switch"
import { ChangeEvent, useState } from "react"
import { Input } from "../ui/input"
import { MultiSelect } from "../ui/multi-select"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { QUERY_KEY } from "@/core/keys"
import { getBanks } from "@/functions/banks"
import { getAllPeriods } from "@/functions/period"
import { getColorBgByFirstLetter } from "../utils"
import { toast } from "sonner"

interface DefaultCellProps<T> {
    getValue: Function
    row: Row<T>
    column: Column<T>
    table: Table<T>
}

const CellExpand = <T,>({ row }: DefaultCellProps<Transaction>) => {

    const canExpand = row.getCanExpand()

    return canExpand ?
        <Button onClick={row.getToggleExpandedHandler()} size="icon" variant="ghost">
            {row.getIsExpanded() ? <ChevronUp /> : <ChevronDown />}
        </Button>
        : null
}

const CellIndex = <T,>({ getValue, row }: DefaultCellProps<T>) => {

    const { title, ...transaction } = row.original as Transaction
    const id = getValue()
    const index = row.index

    return (
        <div className="flex group items-center transition-all m-0 p-0">
            <span className="group-hover:hidden">{index}</span>
            <Button
                className={
                    cn("invisible group-hover:visible m-0 p-1 h-auto text-xs rounded-sm")
                } asChild>
                <Link href={`/adm/transaction/${id}`}>Abrir</Link>
            </Button>
        </div>
    )
}

const CellTitle = <T,>({ getValue, row, table }: DefaultCellProps<T>) => {

    const queryClient = useQueryClient()

    const [value, setValue] = useState(getValue())
    const [isEditing, setIsEditing] = useState(false)
    const transaction = row.original as Transaction
    const { mutateAsync: updateTransactionFn } = useMutation({
        mutationFn: (body: any) => updateTransaction(transaction.id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onBlur = (e: ChangeEvent<HTMLInputElement>) => {
        const promise = updateTransactionFn({ title: value })
        toast.promise(promise, { loading: 'Carregando alterações...' })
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

    const queryClient = useQueryClient()

    const [value, setValue] = useState<boolean>(getValue())
    const transaction = row.original as Transaction
    const { mutateAsync: updateBilledFn } = useMutation({
        mutationFn: (body: any) => updateTransaction(transaction.id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onCheckedChange = () => {
        const promise = updateBilledFn({ billed: !value })
        toast.promise(promise, { loading: 'Carregando alterações...' })

        setValue((prev) => !prev)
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

    const queryClient = useQueryClient()

    const [value, setValue] = useState<number>(getValue())
    const [isEditing, setIsEditing] = useState(false)

    const transaction = row.original as Transaction
    const { mutateAsync: updateTransactionFn } = useMutation({
        mutationFn: (body: any) => updateTransaction(transaction.id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onBlur = (e: ChangeEvent<HTMLInputElement>) => {
        const promise = updateTransactionFn({ value })
        toast.promise(promise, { loading: 'Carregando alterações...' })
        setIsEditing(false)
    }

    return (
        <div className="cursor-pointer" onClick={() => setIsEditing(true)}>
            {isEditing ? <Input type="number" autoFocus onChange={(e) => setValue(Number(e.target.value))} onBlur={onBlur} value={value} /> :
                <span className={cn(value < 0 && 'text-red-700', value > 0 && 'text-emerald-800')}>{value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>}
        </div>
    )
}

const CellSelect = <T,>({ getValue, row, table }: DefaultCellProps<Transaction>) => {

    const queryClient = useQueryClient()

    const [value, setValue] = useState<'INPUT' | 'OUTPUT'>(getValue())
    const transaction = row.original

    const { mutateAsync: updateBilledFn } = useMutation({
        mutationFn: (body: any) => updateTransaction(transaction.id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onChange = (value: string) => {
        setValue(value as any)
        const promise = updateBilledFn({ type: value })
        toast.promise(promise, { loading: 'Carregando alterações...' })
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

    const queryClient = useQueryClient()

    const [value, setValue] = useState<Date>(getValue())
    const transaction = row.original as Transaction

    const { mutateAsync: updateBilledFn } = useMutation({
        mutationFn: (body: any) => updateTransaction(transaction.id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onChange = (date: Date) => {
        const promise = updateBilledFn({ fromAt: date })
        toast.promise(promise, { loading: 'Carregando alterações...' })
        setValue(date)
    }

    return (
        <InputCalendar value={value} onChange={onChange} />
    )
}

const CellBank = <T,>({ getValue, column, row, table }: DefaultCellProps<Transaction>) => {

    const queryClient = useQueryClient()

    const bank = getValue()
    const transaction = row.original
    const { data: banks, isFetched } = useQuery({ queryKey: [QUERY_KEY.adm.getBanks], queryFn: getBanks })

    const { mutateAsync: updateTransactionFn } = useMutation({
        mutationFn: (body: any) => updateTransaction(transaction.id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onChange = (value: string) => {
        const promise = updateTransactionFn({ bankId: value })
        toast.promise(promise, { loading: 'Carregando alterações...' })
    }

    return (
        <Select defaultValue={`${bank.id}`} onValueChange={(value) => onChange(value)}>
            <SelectTrigger>
                <SelectValue placeholder="Selecione o período" />
            </SelectTrigger>
            <SelectContent>
                {banks?.banks.map(({ id, name }) => (
                    <SelectItem key={id} value={`${id}`}>{name}</SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}

const CellActions = <T,>({ row }: DefaultCellProps<T>) => {

    const queryClient = useQueryClient()

    const transaction = row.original as Transaction
    const { mutateAsync: updateTransactionFn } = useMutation({
        mutationFn: (body: any) => updateTransaction(transaction.id, body),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const handleDelete = () => {
        const promise = updateTransactionFn({ isDelete: true })
        toast.promise(promise, { loading: 'Carregando alterações...' })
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
                <DropdownMenuItem
                    onClick={handleDelete}
                >
                    <Trash /> Deletar?
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

const CellPeriod = <T,>({ getValue, column, row, table }: DefaultCellProps<Transaction>) => {

    const queryClient = useQueryClient()

    const [value, setValue] = useState<string>(getValue())
    const { data: periods, isFetched } = useQuery({ queryKey: [QUERY_KEY.getPeriod], queryFn: getAllPeriods })

    const { mutateAsync: upsertTransactionPeriodFn } = useMutation({
        mutationFn: upsertTransactionPeriod,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const transaction = row.original as Transaction

    const onChange = (value: string) => {
        const promise = upsertTransactionPeriodFn({ transactionId: transaction.id, periodName: value })
        toast.promise(promise, { loading: 'Carregando alterações...' })
    }
    const isGrouped = row.getIsGrouped()

    return (
        <>
            {isFetched && !isGrouped && <Select defaultValue={value} onValueChange={(value) => onChange(value)}>
                <SelectTrigger>
                    <SelectValue placeholder="Selecione o período" />
                </SelectTrigger>
                <SelectContent>
                    {periods?.periods.map(({ id, name }) => (
                        <SelectItem key={id} value={name}>{name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>}
            {isFetched && isGrouped && <span>{value}</span>}
        </>
    )
}

const CellClient = <T,>({ getValue, column, row, table }: DefaultCellProps<Transaction>) => {

    const order = row.original.order
    const service = row.original.service
    const cart = row.original.cart
    const slug = order?.client.name || service?.client.name || cart?.supplier.name

    const name = slug
        ?.split(" ")
        .filter((_, index) => (index > 0 || !!cart))
        .join(" ")
        .toUpperCase() || "OUTRO"

    return (
        <Badge className={cn("text-xs", getColorBgByFirstLetter(name))}>{name}</Badge>
    )
}

const SubComponent = <T,>({ row }: { row: Row<Transaction> }) => {
    const transaction = row.original

    const isService = !!transaction.service?.id
    const isCart = !!transaction.cart?.id
    const isOrder = !!transaction.order?.id

    return (
        <div className="p-6">
            <p>{transaction.id}</p>
            {isService && <Link className="hover:underline" href={`/adm/service/${transaction.service?.id}`}>Ver mais detalhes do serviço</Link>}
            {isCart && <Link className="hover:underline" href={`/adm/purchase/${transaction.cart?.id}`}>Ver mais detalhes da compra</Link>}
            {isOrder && < Link className="hover:underline" href={`/adm/service/${transaction.service?.id}`}>Ver mais detalhes da venda</Link >}
        </div>
    )
}


export {
    CellExpand,
    CellIndex,
    CellTitle,
    CellSwitch,
    CellMoney,
    CellSelect,
    CellLastUpdatedBy,
    CellLastUpdatedAt,
    CellDate,
    CellActions,
    CellBank,
    CellPeriod,
    CellClient,
    SubComponent
}
