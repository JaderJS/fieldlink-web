import { Equipment } from "@/functions/equipment";
import { Station } from "@/functions/stations";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { CellActions } from "./cells";

const columnHelper = createColumnHelper<Equipment>()

export const columns: any = [
    columnHelper.accessor('id', {
        header: '#',
        enableGrouping: false,
    }),
    columnHelper.accessor('sn', {
        id: 'sn',
        header: 'S/N',
        enableGrouping: false,
    }),
    columnHelper.accessor('identifier', {
        header: 'ID',
        enableGrouping: false,
    }),
    columnHelper.accessor('nickname', {
        header: 'apelido',
        enableGrouping: false,
    }),
    columnHelper.accessor('product.name', {
        header: 'Produto',
    }),
    columnHelper.display({
        header: 'Ações',
        cell: CellActions
    })
]