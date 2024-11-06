'use client'

import { UpsertGroups } from "@/components/groups/upsert.groups"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { deleteOneGroup, getAllGroups } from "@/functions/groups"
import { getAllProperties } from "@/functions/properties"
import { useMutation, useQuery } from "@tanstack/react-query"
import { Edit, Search, Trash, View } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function Properties() {

    const { data: properties, refetch: propertiesRefresh } = useQuery({ queryKey: ['all-groups'], queryFn: getAllProperties })
    const { push } = useRouter()

    return (
        <main className="h-screen flex flex-col items-center p-12">
            <div className="flex w-full gap-x-2 p-8">
                <Input />
                <Button size="icon">
                    <Search />
                </Button>
            </div>

            <Table>
                <TableCaption>Lista das propriedades</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Propriedade</TableHead>
                        <TableHead>Gerente</TableHead>
                        <TableHead></TableHead>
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
                                    <Button size="icon" variant="ghost"><View /></Button>
                                </Link>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </main>
    )
}