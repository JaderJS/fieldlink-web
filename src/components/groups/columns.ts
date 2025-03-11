import { Station } from "@/functions/stations";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { Group } from "@/functions/groups";
import { CellActions } from "./cells";

const columnHelper = createColumnHelper<Group>()

export const columns: any = [
    columnHelper.accessor('id', {
        header: '#',
        enableGrouping: false,
    }),
    columnHelper.accessor('title', {
        header: 'Título',
        enableGrouping: false,
    }),
    columnHelper.accessor('type', {
        header: 'Tipo',
    }),
    columnHelper.accessor('identifier', {
        header: 'ID',
    }),
    columnHelper.display({
        header: 'Ações',
        cell: CellActions
    })

]