'use client'

import { UpsertGroups } from "@/components/groups/upsert.groups"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { deleteOneGroup, getAllGroups } from "@/functions/groups"
import { useMutation, useQuery } from "@tanstack/react-query"
import { Edit, Search, Trash } from "lucide-react"
import { useRouter } from "next/navigation"

export default function Groups() {

    const { data: groups, refetch: groupsRefresh } = useQuery({ queryKey: ['all-groups'], queryFn: getAllGroups })
    const { mutateAsync: deleteOneGroupFn } = useMutation({ mutationFn: deleteOneGroup, onSuccess: () => groupsRefresh() })
    const { push } = useRouter()

    return (
        <main className="h-screen flex flex-col items-center p-12">
            <div>
                <Input />
                <Button size="icon">
                    <Search />
                </Button>
            </div>
            <UpsertGroups />
            <Table>
                <TableCaption>Lista dos grupos</TableCaption>
                <TableHeader>
                    <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>ID</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Tipo</TableHead>
                        <TableHead>Opções</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {groups?.groups?.map(({ _id, id, name, type }, index) => (
                        <TableRow key={_id} onClick={() => push(`/group/${_id}`)}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>{id}</TableCell>
                            <TableCell>{name}</TableCell>
                            <TableCell>{type}</TableCell>
                            <TableCell className="flex gap-2">
                                <Button size="icon" variant="ghost">
                                    <Edit />
                                </Button>
                                <Button size="icon" variant="ghost" onClick={() => deleteOneGroupFn(_id)}>
                                    <Trash />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </main>
    )
}