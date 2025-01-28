import { cn } from "@/lib/utils"
import { Calendar } from "../ui/calendar"
import { InputCalendar } from "../global/calendar"
import { ptBR } from "date-fns/locale"
import { Column, ColumnMeta, Row, Table } from "@tanstack/react-table"
import { Transaction, upsertTransactionPeriod } from "@/functions/transactionsv2"
import { ChangeEvent, useState } from "react"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select"
import { CustomTableMeta } from "./view.transactions"
import { useMutation, useQuery } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"
import { getAllPeriods } from "@/functions/period"
import { TowerControl } from "lucide-react"


interface ExtendedColumnMeta<T> extends ColumnMeta<T, any> {
    [key: string]: any | undefined
}
interface DefaultCellProps<T> {
    getValue: Function
    row: Row<T>
    column: Column<T> & { columnDef: { meta?: ExtendedColumnMeta<T> } }
    table: Table<T> & { options: { meta?: CustomTableMeta<T> } }
}

const CellPeriod = <T,>({ getValue, column, row, table }: DefaultCellProps<T>) => {
    const [value, setValue] = useState<string>(getValue())
    const { data: periods, isFetched } = useQuery({ queryKey: [QUERY_KEY.getPeriod], queryFn: getAllPeriods })
    const { mutateAsync: upsertTransactionPeriodFn } = useMutation({ mutationFn: upsertTransactionPeriod })

    const transaction = row.original as Transaction

    const onChange = (value: string) => {
        upsertTransactionPeriodFn({ transactionId: transaction.id, periodName: value })
    }

    return (
        <>
            {isFetched && <Select defaultValue={value} onValueChange={(value) => onChange(value)}>
                <SelectTrigger>
                    <SelectValue placeholder="Selecione o período" />
                </SelectTrigger>
                <SelectContent>
                    {periods?.periods.map(({ id, name }) => (
                        <SelectItem key={id} value={name}>{name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>}
        </>
    )
}

export { CellPeriod }