'use client'

import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getProperty } from "@/functions/properties"
import { useQuery } from "@tanstack/react-query"

export default function Property({ params }: { params: { _id: string } }) {

    const { data: property } = useQuery({ queryKey: ['property', params._id], queryFn: () => getProperty(params._id) })
    console.log(property)
    const sites = property?.property.sites
    return (
        <main className="h-screen flex flex-col items-center p-12">
            <p className="text-6xl font-bold antialiased">{property?.property.name}</p>
            <p className="text-2xl font-semibold antialiased">{property?.property.manager}</p>
            <Table>
                <TableCaption>Lista das propriedades</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>RX</TableHead>
                        <TableHead>TX</TableHead>
                        <TableHead>Tipo</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {sites?.map(({ _id, frequency, system }, index) => (
                        <TableRow key={_id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>{frequency.rx}MHz</TableCell>
                            <TableCell>{frequency.tx}MHz</TableCell>
                            {!!system?.analog&&<TableCell>Analógica</TableCell>}
                            {!!system?.digital&&<TableCell>Digital</TableCell>}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </main>
    )
}