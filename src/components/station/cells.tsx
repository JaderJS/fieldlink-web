import { Station } from "@/functions/stations"
import { Column, Row, Table } from "@tanstack/react-table"
import { Badge } from "../ui/badge"
import { getColorBgByFirstLetter } from "../utils"
import { cn } from "@/lib/utils"
import { Button } from "../ui/button"
import Link from "next/link"

interface DefaultCellProps<T> {
    getValue: Function
    row: Row<T>
    column: Column<T>
    table: Table<T>
}

const CellIndex = ({ row }: DefaultCellProps<Station>) => {

    const id = row.original.id
    const index = row.index

    return (
        <div className="group">
            <span className="group-hover:hidden">{index}</span>
            <Button
                size="sm"
                variant="link"
                className="opacity-0 group-hover:opacity-100 h-auto p-1"
            >
                <Link href={`/station/${id}`}>
                    Abrir
                </Link>
            </Button>
        </div>
    )
}

const CellType = ({ row }: DefaultCellProps<Station>) => {

    const isDigital = !!row.original.digital
    const isAnalog = !!row.original.analog

    return (
        <>
            {isDigital && <Badge className="bg-purple-600">Digital</Badge>}
            {isAnalog && <Badge className="bg-orange-600">Analog</Badge>}
        </>
    )
}

const CellTechnology = ({ row }: DefaultCellProps<Station>) => {

    const digital = row.original.digital
    const analog = row.original.analog

    return (
        <>
            {digital && <div className="flex gap-x-2">
                <Badge
                    className={getColorBgByFirstLetter(String(digital.colorCode))}
                >
                    COLOR CODE: {digital.colorCode}
                </Badge>
                <Badge
                    className={getColorBgByFirstLetter(String(digital.slot))}
                >
                    SLOT: {digital.slot}
                </Badge>
            </div>}
            {analog && <div className="flex gap-x-2">
                <Badge
                    className={getColorBgByFirstLetter(String(analog.silent))}
                >
                    {analog.silent}
                </Badge>
                {analog.encoder !== 0 && <Badge
                    className={cn(getColorBgByFirstLetter(String(analog.encoder)), 'text-nowrap')}
                >
                    {analog.encoder} Hz
                </Badge>}
                {analog.decoder !== 0 && <Badge
                    className={cn(getColorBgByFirstLetter(String(analog.decoder)), 'text-nowrap')}
                >
                    {analog.decoder} Hz
                </Badge>}
            </div>}
        </>
    )
}

export { CellType, CellTechnology, CellIndex }