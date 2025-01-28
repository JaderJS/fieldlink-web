'use client'

import { ChangeEvent, useState } from "react"
import { Input } from "../ui/input"
import { Column, Row, Table } from "@tanstack/react-table"
import { CustomTableMeta } from "./view.transactions"

const Cell = <T,>({ getValue, row, column, table }: { getValue: Function, row: Row<T>, column: Column<T>, table: Table<T> & { options: { meta?: CustomTableMeta<T> } } }) => {
    const [value, setValue] = useState(getValue())
    const [isEditing, setIsEditing] = useState(false)

    const onBlur = (e: ChangeEvent<HTMLInputElement>) => {
        table.options?.meta?.onChange?.(row.index, row.original)
        setIsEditing(false)
    }

    const onChange = (e: ChangeEvent<HTMLInputElement>) => {
        setValue(e.target.value)
    }

    return (
        <div className="cursor-pointer" onClick={() => setIsEditing(true)}>
            {isEditing ? <Input
                className="max-w-sm"
                autoFocus
                onBlur={onBlur}
                onChange={onChange}
                value={value}
            /> :
                <span>{value}</span>
            }
        </div>
    )
}

export { Cell }