
'use client'

import { QUERY_KEY } from "@/core/keys"
import { Daily, deleteDaily, getMyDailies } from "@/functions/user"
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { Trash } from "lucide-react"

const ViewDailies = ({ myDailies }: { myDailies: Daily[] }) => {

    const queryClient = useQueryClient()

    const { data } = useSuspenseQuery({
        queryKey: [QUERY_KEY.user.getMyDailies],
        queryFn: getMyDailies,
        initialData: { myDailies },
        select: data => data.myDailies
    })

    const { mutateAsync: safeDeleteFn } = useMutation({
        mutationFn: deleteDaily,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.user.getMyDailies] })
        }
    })

    return (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.filter(({ isActive }) => isActive).map((daily) => (
                <Card key={daily.id} className="min-w-80 flex-1 w-full">
                    <CardHeader className="h-28">
                        <CardTitle>{daily.title}</CardTitle>
                        <CardDescription>{daily.description}</CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Button asChild variant="link">
                            <Link href={`/daily/${daily.id}`}>Ver mais</Link>
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => safeDeleteFn(daily.id)}><Trash /></Button>
                    </CardFooter>
                </Card>
            ))}
            {data.length === 0 && <>
                <p className="align-middle my-auto">Você não tem nenhum diário deseja <Link href={`/daily/new`} className="hover:underline font-semibold">criar um?</Link></p>
            </>}
        </section>
    )
}

export { ViewDailies }