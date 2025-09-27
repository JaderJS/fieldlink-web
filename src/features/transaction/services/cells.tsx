'use client'
import { cn } from "@/lib/utils"
import { format, formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Column, Row, Table } from "@tanstack/react-table"
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { CalendarIcon, ChevronDown, ChevronsUpDown, ChevronUp, MoreHorizontal, Package, ShoppingBag, ShoppingBasket, Trash, Wrench } from "lucide-react"
import { ChangeEvent, useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { KEYS } from "@/core/keys"
import { getBgColorByWord, getBgColorByWord_, getColorBgByFirstLetter } from "@/components/utils"
import { toast } from "sonner"
import { useAuth } from "@/providers/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { InputCalendar } from "@/components/global/calendar"
import { Editor } from "@/features/editor"
import { upsertTransaction } from "@/features/adm/services/transaction.crud"
import { getBanks } from "@/features/adm/services/bank.crud"
import { getPeriods } from "@/features/adm/services/period.crud"
import { Transaction } from "@/features/transaction/types"
import { NumberField, Input as InputAria } from "react-aria-components"
import { useUpsertTransaction } from "../hooks/useUpsertTransaction"
import { RiMoneyCnyBoxLine, RiOrderPlayFill, RiShakeHandsLine } from "@remixicon/react"
import { QuestionMarkIcon } from "@radix-ui/react-icons"
import { Badge } from "@/components/ui/badge"
import { useIsMobile } from "@/hooks/use-mobile"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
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

    const [value, setValue] = useState(getValue())
    const [isEditing, setIsEditing] = useState(false)

    const { mutate: upsertTransactionFn } = useUpsertTransaction()

    const handleBlur = (e: ChangeEvent<HTMLInputElement>) => {
        upsertTransactionFn({ ...row.original, title: value })
        setIsEditing(false)
    }

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        setValue(e.target.value)
    }

    return (
        <Input
            value={value}
            onBlur={handleBlur}
            onChange={handleChange}
            className="border-0 shadow-none focus:ring-0 outline-none"
        />
    )
}

const CellSwitch = <T,>({ getValue, row, table }: DefaultCellProps<Transaction>) => {

    const { mutate: upsertTransactionFn } = useUpsertTransaction()

    const handleCheck = (value: boolean) => {
        upsertTransactionFn({ ...row.original, billed: value })
    }

    return (
        <Switch
            className="data-[state=checked]:bg-emerald-600"
            onCheckedChange={handleCheck}
            checked={getValue()}
        />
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

    return (
        <NumberField
            value={Math.abs(getValue())}
            isReadOnly
            formatOptions={{ currency: "BRL", style: "currency" }}
        >
            <InputAria />
        </NumberField>
    )
}

const CellSelect = <T,>({ getValue, row, table }: DefaultCellProps<Transaction>) => {


    const [value, setValue] = useState<'INPUT' | 'OUTPUT'>(getValue())

    const { mutate: upsertTransactionFn } = useUpsertTransaction()

    const onChange = (value: string) => {
        setValue(value as any)
        upsertTransactionFn({ ...row.original, type: value })
    }

    const isGrouped = row.getIsGrouped()


    return (
        <>
            {!isGrouped && <Select
                value={value}
                onValueChange={onChange}
            >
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

    const [date, setDate] = useState<Date>(getValue())

    const { mutate: upsertTransactionFn } = useUpsertTransaction()

    const handleChange = (date?: Date) => {
        if (!date) return
        upsertTransactionFn({ ...row.original, fromAt: date })
        setDate(date)
    }

    return (
        <>
            <Popover>
                <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn(
                            "w-fit pl-3 text-left font-normal",
                            !date && "text-muted-foreground"
                        )}
                    >
                        {date ? (
                            format(date, "P", { locale: ptBR })
                        ) : (
                            <span>Selecione a data</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={handleChange}
                        disabled={(date) =>
                            date > new Date("2100-01-01") || date < new Date("1900-01-01")
                        }
                        captionLayout="dropdown"
                    />
                </PopoverContent>
            </Popover>
        </>
    )
}

const CellBank = <T,>({ getValue, column, row, table }: DefaultCellProps<Transaction>) => {

    const bank = getValue()

    const { data: banks } = useQuery({
        queryKey: KEYS.bank.getAll(),
        queryFn: getBanks,
        select: data => data.banks,
        initialData: { banks: [] }
    })

    const { mutate: upsertTransactionFn } = useUpsertTransaction()

    const handleChange = (value: string) => {
        upsertTransactionFn({ ...row.original, bankId: value })
    }

    return (
        <>
            <Select
                value={`${bank.id}`}
                onValueChange={handleChange}
            >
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
            queryClient.invalidateQueries({ queryKey: KEYS.transaction.getAll() })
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
                    // disabled={!hasPermission(user, 'transactions', 'delete', transaction)}
                    onClick={handleDelete}
                >
                    <Trash /> Deletar?
                </DropdownMenuItem>
                <DropdownMenuItem disabled className="text-xs">editado há {formatDistanceToNow(transaction.updatedAt, { locale: ptBR })}</DropdownMenuItem>
                <DropdownMenuItem disabled className="text-xs">criado há {formatDistanceToNow(transaction.createdAt, { locale: ptBR })}</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

const CellPeriod = <T,>({ getValue, column, row, table }: DefaultCellProps<Transaction>) => {

    const periods = getValue() as string[]

    return (
        <div className="flex flex-col gap-1 line-clamp-2">
            {periods.map((p, idx) => (
                <Badge key={idx} variant="outline" className="text-xs">
                    {p}
                </Badge>
            ))}
        </div>
    )

}

const CellClient = <T,>({ getValue, column, row, table }: DefaultCellProps<Transaction>) => {

    const order = row.original.order
    // const service = row.original.service
    const cart = row.original.cart
    // const slug = order?.client.name || service?.client.name || cart?.supplier.name

    const name = ""
    //  slug
    // ?.split(" ")
    // .filter((_, index) => (index > 0 || !!cart))
    // .join(" ")
    // .toUpperCase() || "OUTRO"

    return (
        <Badge className={cn("text-xs", getBgColorByWord(name))}>{name}</Badge>
    )
}

const SubComponent = <T,>({ row }: { row: Row<Transaction> }) => {
    const transaction = row.original

    // const isService = !!transaction.service?.id
    const isCart = !!transaction.cart?.id
    const isOrder = !!transaction.order?.id

    return (
        <div className="p-6">
            <p>{transaction.id}</p>
            {/* {isService && <Link className="hover:underline" href={`/adm/service/${transaction.service?.id}`}>Ver mais detalhes do serviço</Link>}
            {isCart && <Link className="hover:underline" href={`/adm/purchase/${transaction.cart?.id}`}>Ver mais detalhes da compra</Link>}
            {isOrder && < Link className="hover:underline" href={`/adm/service/${transaction.service?.id}`}>Ver mais detalhes da venda</Link >} */}
            <Editor disabled content={transaction.content} />
        </div>
    )
}

const CellViewMore = <T,>({ row }: { row: Row<Transaction> }) => {

    const isMobile = useIsMobile
    const hasOrder = row.original.orderId
    const hasCart = row.original.cartId

    const client = row.original.order?.client.name
    const supplier = row.original.cart?.supplier.name

    return (
        <div className="flex flex-row gap-y-2 gap-x-1 items-center">
            {!hasOrder && !hasCart && <QuestionMarkIcon />}
            {hasOrder && <>
                <RiShakeHandsLine />
                {!isMobile && <Badge className="text-xs w-20 line-clamp-1">{String(client).slice(0, 12)}</Badge>}
            </>}
            {hasCart && <>
                <Package />
                {!isMobile && <Badge className="text-xs">{String(supplier).slice(0, 12)}</Badge>}
            </>}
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
