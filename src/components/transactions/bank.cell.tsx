import { cn } from "@/lib/utils"
import { Calendar } from "../ui/calendar"
import { InputCalendar } from "../global/calendar"
import { ptBR } from "date-fns/locale"
import { Column, ColumnMeta, Row, Table } from "@tanstack/react-table"
import { Transaction, updateTransaction, upsertTransactionPeriod } from "@/functions/transactionsv2"
import { ChangeEvent, useState } from "react"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select"
import { CustomTableMeta } from "./view.transactions"
import { useMutation, useQuery } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"
import { getAllPeriods } from "@/functions/period"
import { MultiSelect } from "../ui/multi-select"
import { Bank, getBanks } from "@/functions/banks"


interface ExtendedColumnMeta<T> extends ColumnMeta<T, any> {
    [key: string]: any | undefined
}
interface DefaultCellProps<T> {
    getValue: Function
    row: Row<T>
    column: Column<T> & { columnDef: { meta?: ExtendedColumnMeta<T> } }
    table: Table<T> & { options: { meta?: CustomTableMeta<T> } }
}

const CellBank = <T,>({ getValue, column, row, table }: DefaultCellProps<T>) => {

    const bank = getValue() as Bank
    const transaction = row.original as Transaction
    const { data: banks, isFetched } = useQuery({ queryKey: [QUERY_KEY.getBanks], queryFn: getBanks })
    const { mutateAsync: updateTransactionFn } = useMutation({ mutationFn: (body: any) => updateTransaction(transaction.id, body) })

    const onChange = (value: string) => {
        updateTransactionFn({ bankId: value })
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

export { CellBank }