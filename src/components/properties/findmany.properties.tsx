'use client'
import { getAllProperties } from "@/functions/properties"
import { useQuery } from "@tanstack/react-query"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table"
import Link from "next/link"
import { Button } from "../ui/button"
import { Accessibility, MoreHorizontal, Plus, View } from "lucide-react"
import { InsertOneProperty } from "./insertone.property"

const FindManyProperties = () => {

    const { data: properties, refetch: propertiesRefresh } = useQuery({ queryKey: ['find-many-properties'], queryFn: getAllProperties })

    if (properties?.properties.length === 0) {
        return (
            <>
                <h3>Nenhuma propriedade cadastrada, deseja adicionar?</h3>
                <InsertOneProperty >
                    <Button>Adicionar</Button>
                </InsertOneProperty>
            </>
        )
    }

    return (
        <main className="p-3 border rounded-lg h-fit">
            <InsertOneProperty onSave={() => propertiesRefresh()}>
                <Button className="w-full"><Plus /></Button>
            </InsertOneProperty>
            <Table>
                <TableCaption>Lista das propriedades</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Propriedade</TableHead>
                        <TableHead>Gerente</TableHead>
                        <TableHead>View</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {properties?.properties?.map(({ _id, name, manager }, index) => (
                        <TableRow key={_id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>{name}</TableCell>
                            <TableCell>{manager}</TableCell>
                            <TableCell>
                                <Link href={`/dashboard/property/${_id}`}>
                                    <Button size="icon" variant="ghost"><MoreHorizontal /></Button>
                                </Link>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>

        </main>
    )
}

export { FindManyProperties }