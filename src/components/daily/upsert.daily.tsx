'use client'

import { Daily, upsertMyDaily } from "@/functions/user"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { DEFAULT, UpsertDailySchema, upsertDailySchema } from "./functions"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { Editor } from "../editor/editor"
import { Input } from "../ui/input"
import { Textarea } from "../ui/textarea"
import { Card, CardContent, CardHeader } from "../ui/card"
import { QUERY_KEY } from "@/core/keys"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

const UpsertDaily = ({ daily }: { daily?: Daily }) => {

    const { push } = useRouter()
    const queryClient = useQueryClient()

    const { mutateAsync: upsertDailyFn } = useMutation({
        mutationFn: upsertMyDaily,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.user.getMyDailies] })
            if (!daily)
                push(`/daily`)

            toast.success('Nota salva')
        }
    })
    const form = useForm<UpsertDailySchema>({
        resolver: zodResolver(upsertDailySchema),
        defaultValues: !!daily ? daily : DEFAULT
    })

    const submit = (data: UpsertDailySchema) => {
        upsertDailyFn(data)
    }

    return (
        <Card>
            <Form {...form}>
                <form onBlur={form.handleSubmit(submit)}>
                    <CardHeader>
                        <FormField
                            name="title"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="space-y-0">
                                    <FormLabel>Titulo</FormLabel>
                                    <FormDescription>Adicione um titulo para seu diário</FormDescription>
                                    <FormControl>
                                        <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name="description"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="space-y-0">
                                    <FormLabel>Descrição</FormLabel>
                                    <FormDescription>Caso queira adicione aqui uma descrição</FormDescription>
                                    <FormControl>
                                        <Textarea {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardHeader>

                    <CardContent>
                        <FormField
                            name="content"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="text-muted-foreground min-h-80 border rounded-lg p-3">
                                    <FormControl>
                                        <Editor content={field.value} onChange={field.onChange} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </CardContent>
                    <Input type="submit" />
                </form>
            </Form>

        </Card>
    )
}

export { UpsertDaily }