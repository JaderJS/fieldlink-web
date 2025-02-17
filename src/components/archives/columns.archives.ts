import { ColumnDef, createColumnHelper } from "@tanstack/react-table"
import { formatToBRL } from "../utils"
import { Archive } from "@/functions/archives"
import { CellActions, CellIndex, CellLastUpdatedAt, CellLinkTo } from "./cells"

const columnHelper = createColumnHelper<Archive>()

export const columns = [
    columnHelper.accessor('cuid', {
        header: "#",
        cell: CellIndex,
        enableGrouping: false
    }),
    columnHelper.accessor('pathUrl', {
        header: "Nome",
        cell: CellLinkTo,
        enableGrouping: false
    }),
    columnHelper.accessor('size', {
        header: "Tamanho",
        enableGrouping: false
    }),
    columnHelper.accessor('updatedAt', {
        header: "Ultima modificação",
        cell: CellLastUpdatedAt,
        enableGrouping: false
    }),
    columnHelper.display({
        header: 'Ações',
        cell: CellActions,
    })
] 