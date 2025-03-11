import { Station } from "@/functions/stations";
import { ColumnDef, createColumnHelper } from "@tanstack/react-table";
import { CellIndex, CellTechnology, CellType } from "./cells";

const columnHelper = createColumnHelper<Station>()

export const columns: any = [
    columnHelper.accessor('id', {
        header: '#',
        cell: CellIndex,
        enableGrouping: false,
    }),
    columnHelper.accessor('property.title', {
        header: 'Propriedade',
        enableGrouping: false,
    }),
    columnHelper.display({
        header: "Tecnologia",
        cell: CellType
    }),
    columnHelper.accessor('rx', {
        id: 'rx',
        header: 'RX',
        cell: (value) => `${value.getValue() / 1E6}MHz`
    }),
    columnHelper.accessor('tx', {
        id: 'tx',
        header: 'TX',
        cell: (value) => `${value.getValue() / 1E6}MHz`
    }),
    columnHelper.accessor('analog', {
        header: 'Tecnologia?',
        cell: CellTechnology,
        enableGrouping: false,
    }),
]