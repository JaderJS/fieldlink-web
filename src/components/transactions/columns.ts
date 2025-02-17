import { Transaction } from "@/functions/transactionsv2"
import { ColumnDef, createColumnHelper } from "@tanstack/react-table"
import { CellActions, CellBank, CellClient, CellDate, CellExpand, CellIndex, CellLastUpdatedAt, CellLastUpdatedBy, CellMoney, CellPeriod, CellSelect, CellSwitch, CellTitle } from "./cells"
import { formatToBRL } from "../utils"

const columnHelper = createColumnHelper<Transaction>()

export const columns = [
    columnHelper.display({
        id: 'view',
        cell: CellExpand,
    }),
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
    columnHelper.display({
        header: 'Cliente',
        cell: CellClient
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
        aggregationFn: (columnValues, rows) => {
            return rows
                .filter(row => row.original?.billed)
                .reduce((acc, row) => acc + row.original.value, 0)
        },
        aggregatedCell: ({ getValue, row }) => `Total parcial ${formatToBRL(getValue())}`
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
    }),
    columnHelper.display({
        header: 'Ações',
        cell: CellActions
    })
] 