'use client'
import { cn } from "@/lib/utils"
import { format, formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Column, Row, Table } from "@tanstack/react-table"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge, ChevronDown, ChevronsUpDown, ChevronUp, MoreHorizontal, ShoppingBag, ShoppingBasket, Trash, Wrench } from "lucide-react"
import { Transaction, updateTransaction, upsertTransaction, upsertTransactionPeriod } from "@/functions/transactions"
import { ChangeEvent, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { QUERY_KEY } from "@/core/keys"
import { getBanks } from "@/functions/banks"
import { getAllPeriods } from "@/functions/period"
import { getBgColorByWord, getBgColorByWord_, getColorBgByFirstLetter } from "@/components/utils"
import { toast } from "sonner"
import { SelectCreatable } from "@/components/global/select.create"
import { useAuth } from "@/providers/auth"
import { Input as InputMoney } from "@/components/global/input.money"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { InputCalendar } from "@/components/global/calendar"
import { Editor } from "@/features/editor"
// import { Editor } from "../editor/editor"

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

const CellIndex = <T,>({ getValue, row }: DefaultCellProps<Transaction>) => {

    const transaction = row.original
    const id = getValue()
    const index = row.index

    return (
        <div className="flex group items-center transition-all m-0 p-0">
            <span className="group-hover:hidden">{index}</span>
            <Button
                variant="link"
                className={
                    cn("invisible group-hover:visible m-0 p-1 h-auto text-xs rounded-sm")
                } asChild>
                <Link target="_blank" rel="noopener noreferrer" href={`/adm/transaction/${id}`}>Abrir</Link>
            </Button>
        </div>
    )
}

const CellTitle = <T,>({ getValue, row, table }: DefaultCellProps<Transaction>) => {

    const queryClient = useQueryClient()

    const [value, setValue] = useState(getValue())
    const [isEditing, setIsEditing] = useState(false)

    const transaction = row.original
    const { mutateAsync: upsertTransactionFn } = useMutation({
        mutationFn: upsertTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onBlur = (e: ChangeEvent<HTMLInputElement>) => {
        const promise = upsertTransactionFn({ ...transaction, title: value })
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

const CellSwitch = <T,>({ getValue, row, table }: DefaultCellProps<Transaction>) => {

    const queryClient = useQueryClient()

    const [value, setValue] = useState<boolean>(getValue())

    const transaction = row.original
    const { mutateAsync: upsertTransactionFn } = useMutation({
        mutationFn: upsertTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onCheckedChange = () => {
        const promise = upsertTransactionFn({ ...transaction, billed: !value })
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

const CellMoney = <T,>({ getValue, row, table }: DefaultCellProps<Transaction>) => {

    const queryClient = useQueryClient()
    const [value, setValue] = useState<number>(getValue())

    const transaction = row.original
    const { mutateAsync: upsertTransactionFn } = useMutation({
        mutationFn: upsertTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onCallback = (value: number) => {
        const promise = upsertTransactionFn({ ...transaction, value: value })
        toast.promise(promise, { loading: 'Carregando alterações...' })
    }

    return (
        <div>
            <InputMoney
                type="currency"
                value={value}
                onChange={(e: any) => setValue(Number(e.target.value))}
                onCallback={onCallback}
                className={cn("border-none shadow-none font-bold", transaction.type === 'INPUT' ? "text-emerald-500" : "text-red-400")}
            />
        </div>
    )
}

const CellSelect = <T,>({ getValue, row, table }: DefaultCellProps<Transaction>) => {

    const queryClient = useQueryClient()

    const [value, setValue] = useState<'INPUT' | 'OUTPUT'>(getValue())
    const transaction = row.original

    const { mutateAsync: upsertTransactionFn } = useMutation({
        mutationFn: upsertTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onChange = (value: string) => {
        setValue(value as any)
        const promise = upsertTransactionFn({ ...transaction, type: value })
        toast.promise(promise, { loading: 'Carregando alterações...' })
    }

    const isGrouped = row.getIsGrouped()

    return (
        <>
            {!isGrouped && <Select defaultValue={value} onValueChange={onChange}>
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
            </Select>}
            {isGrouped && <span className={cn(value === 'OUTPUT' ? 'text-red-500' : 'text-emerald-500')}>{value}</span >}
        </>

    )
}

const CellDate = <T,>({ getValue, row, table }: DefaultCellProps<Transaction>) => {

    const queryClient = useQueryClient()

    const [value, setValue] = useState<Date>(getValue())
    const transaction = row.original

    const { mutateAsync: upsertTransactionFn } = useMutation({
        mutationFn: upsertTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onChange = (date: Date) => {
        const promise = upsertTransactionFn({ ...transaction, fromAt: date })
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
    const { data: banks } = useQuery({
        queryKey: [QUERY_KEY.adm.getBanks],
        queryFn: getBanks,
        select: data => data.banks,
        initialData: { banks: [] }
    })

    const { mutateAsync: upsertTransactionFn } = useMutation({
        mutationFn: upsertTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const onChange = (value: string) => {
        const promise = upsertTransactionFn({ ...transaction, bankId: value })
        toast.promise(promise, { loading: 'Carregando alterações...' })
    }

    return (
        <>
            {/* <SelectCreatable
                defaultValue={[`${bank.id}`]}
                options={banks?.map(({ id, name }) => ({ value: `${id}`, label: name }))}
                onValueChange={(values) => onChange(values[0])}
            /> */}
            <Select defaultValue={`${bank.id}`} onValueChange={(value) => onChange(value)}>
                <SelectTrigger>
                    <SelectValue placeholder="Selecione o período" />
                </SelectTrigger>
                <SelectContent>
                    {banks?.map(({ id, name }) => (
                        <SelectItem key={id} value={`${id}`}>{name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </>

    )
}

const CellActions = <T,>({ row }: DefaultCellProps<Transaction>) => {

    const { hasPermission, user } = useAuth()
    const queryClient = useQueryClient()

    const transaction = row.original
    const { mutateAsync: upsertTransactionFn } = useMutation({
        mutationFn: upsertTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
        }
    })

    const handleDelete = () => {
        const promise = upsertTransactionFn({ ...transaction, isDelete: true })
        toast.promise(promise, { loading: 'Carregando alterações...' })
    }
    if (!user) return null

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
                    disabled={!hasPermission(user, 'transactions', 'delete', transaction)}
                    onClick={handleDelete}
                >
                    <Trash /> Deletar?
                </DropdownMenuItem>
                <DropdownMenuItem disabled className="text-xs">há {formatDistanceToNow(transaction.updatedAt, { locale: ptBR })}</DropdownMenuItem>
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
        <Badge className={cn("text-xs", getBgColorByWord(name))}>{name}</Badge>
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
            <Editor disabled content={transaction.content} />
        </div>
    )
}

const CellViewMore = <T,>({ row }: { row: Row<Transaction> }) => {
    const transaction = row.original
    const isService = !!transaction.service?.id
    const isCart = !!transaction.cart?.id
    const isOrder = !!transaction.order?.id
    const hasClient = (isService || isCart || isOrder) && (!!transaction.service?.client || !!transaction.cart?.supplier || !!transaction.order?.client)
    const installments = transaction.groupTransactions?.map((t, index) => ({
        n: index + 1,
        value: t.value,
        slug: `${index + 1}/${transaction.groupTransactions?.length}`
    })) ?? []

    const order = transaction.order
    const service = transaction.service
    const cart = transaction.cart
    const client = order?.client.name || service?.client.name || cart?.supplier.name
    const name = client
        ?.split(" ")
        .filter((_, index) => (index > 0 || !!cart))
        .join(" ")
        .toUpperCase() || "OUTRO"


    const sizeIcons = 16

    return (
        <div className="flex flex-row gap-y-2 gap-x-1 items-center">
            {installments.length > 0 && <div className="flex flex-col">{installments.map(({ slug }) => (<span>{slug}</span>))}</div>}
            {isService && <Wrench size={sizeIcons} />}
            {isCart && <ShoppingBasket size={sizeIcons} />}
            {isOrder && <ShoppingBag size={sizeIcons} />}
            {hasClient && <Badge style={{ backgroundColor: getBgColorByWord_(name) }} className={cn("text-[0.65rem] truncate w-[80px] overflow-hidden whitespace-nowrap")}>{name}</Badge>}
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
    SubComponent,
    CellViewMore
}
