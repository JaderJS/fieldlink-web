import { Transaction } from "@/functions/transactions"
import { ColumnDef, createColumnHelper } from "@tanstack/react-table"
import { CellActions, CellBank, CellClient, CellDate, CellExpand, CellIndex, CellLastUpdatedAt, CellLastUpdatedBy, CellMoney, CellPeriod, CellSelect, CellSwitch, CellTitle, CellViewMore } from "./cells"
import { formatToBRL } from "@/functions/utils"
// import { formatToBRL } from "../utils"

const columnHelper = createColumnHelper<Transaction>()

export const columns = [
    columnHelper.display({
        id: 'view',
        cell: CellExpand,
    }),
    columnHelper.accessor('id', {
        header: "#",
        cell: CellIndex,
        enableGrouping: false,
        aggregationFn: 'count'
    }),
    columnHelper.accessor('period.name', {
        header: 'Período',
        cell: CellPeriod,
        meta: {
            enableDuplicateInGrouping: true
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
    columnHelper.display({
        header: 'Mais',
        cell: CellViewMore
    }),
    columnHelper.display({
        header: 'Ações',
        cell: CellActions
    })
] 