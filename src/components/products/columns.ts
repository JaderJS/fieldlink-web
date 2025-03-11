import { createColumnHelper } from "@tanstack/react-table"
import { CellActions, CellCategory, CellImage, CellIndex, CellMoney, CellOrder } from "./cells"
import { Product } from "./view.products"

const columnHelper = createColumnHelper<Product>()

export const columns = [
    columnHelper.accessor('id', {
        header: '#',
        cell: CellIndex,
        enableGrouping: false,
    }),
    columnHelper.accessor('name', {
        header: 'Nome',
        enableGrouping: false
    }),
    columnHelper.accessor('pictureUrl', {
        header: 'Miniatura',
        cell: CellImage,
        enableGrouping: false,
    }),
    columnHelper.accessor('stock', {
        header: 'Em estoque',
        cell: CellOrder,
        enableGrouping: false,
    }),
    columnHelper.accessor('saleValue', {
        header: 'Valor',
        cell: CellMoney,
        enableGrouping: false
    }),
    columnHelper.accessor('category.name', {
        header: 'Categoria',
        cell: CellCategory,
    }),
    columnHelper.display({
        header: 'Ações',
        cell: CellActions
    })
]