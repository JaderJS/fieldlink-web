import { Transaction } from "@/functions/transactionsv2"
import { ColumnDef, createColumnHelper } from "@tanstack/react-table"
import { Cell } from "./table.cell"
import { CellDate, CellIndex, CellLastUpdatedAt, CellLastUpdatedBy, CellMoney, CellSelect, CellSwitch, CellTitle } from "./table.transactions"
import { CellPeriod } from "./period.cell"
import { CellBank } from "./bank.cell"

const columnHelper = createColumnHelper<Transaction>()

export const columns = [
    columnHelper.accessor('id', {
        header: "#",
        cell: CellIndex,
        meta: {
            type: 'number'
        },
        enableGrouping: false,
        aggregationFn: 'count'
    }),
    columnHelper.accessor('period.name', {
        header: 'Período',
        cell: CellPeriod,
        meta: {
            key: 'period.name'
        },
    }),
    columnHelper.accessor('title', {
        header: 'Titulo',
        cell: CellTitle,
        enableGrouping: false,
    }),
    columnHelper.accessor('type', {
        header: 'Tipo?',
        cell: CellSelect
    }),
    columnHelper.accessor('bank', {
        header: 'Banco',
        cell: CellBank
    }),
    columnHelper.accessor('billed', {
        header: 'Faturado?',
        cell: CellSwitch
    }),
    columnHelper.accessor('fromAt', {
        header: "Data",
        cell: CellDate
    }),
    columnHelper.accessor('value', {
        header: "Valor",
        cell: CellMoney,
        enableGrouping: false,
        aggregationFn: 'sum',
        aggregatedCell: ({ getValue }) => `Total parcial ${getValue().toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`
    }),
    columnHelper.accessor('updatedBy.nickname', {
        header: 'Modificado por?',
        cell: CellLastUpdatedBy,
        enableGrouping: false,
    }),
    columnHelper.accessor('updatedAt', {
        header: 'Ultima atualização',
        cell: CellLastUpdatedAt,
        enableGrouping: false,
    })
] 