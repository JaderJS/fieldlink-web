import { ColumnDef } from "@tanstack/react-table"
import { faker } from '@faker-js/faker'
import { Button } from "../ui/button"
import { Plus } from "lucide-react"

interface FieldProps {
    id: string
    value: any
}

const COLUMNS: ColumnDef<any>[] = [
    { id: 'title-0', header: 'TITLE', accessorKey: 'title-0' },
    { id: 'title-1', header: 'TITLE', accessorKey: 'title-1' },
   
]

const DATA = Array.from({ length: 2 }).map((_, index) => {

    const values = [{ id: 'title-0', type: 'string' }, { id: 'title-1', type: 'string' }]
    const result = values.reduce((acc, { id }) => {
        acc[id] = faker.person.firstName()
        return acc;
    }, {} as Record<string, string>);
    return result;

})

const DATA_ = [
    {
        _id: "cuid",
        label: "title",
        description: "description",
        icon: "icon",
        field: {
            type: "tipo",
            value: "alguma coisa",
            options: [],
            history: []
        }
    }
]



// const DATA = [{ "title-0": "DEBUG", "title-1": "JADER" }, { 'title-0': "DEBUG 2" }]

export { DATA, COLUMNS }