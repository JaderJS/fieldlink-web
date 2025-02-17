'use client'

import { Archive as IArchive, uploadArchive, upsertArchive } from "@/functions/archives"
import { Uploader } from "./uploader"
import { useForm } from "react-hook-form"
import { upsertArchiveSchema, UpsertArchiveSchema } from "./functions.archive"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"
import { Loader2 } from "lucide-react"

interface Connect {
    transaction?: {
        id?: number
        in?: number[]
    }
}

const UpsertArchive = ({ archive, connect }: { archive?: IArchive, connect?: Connect }) => {

    const queryClient = useQueryClient()

    const form = useForm<UpsertArchiveSchema>({ resolver: zodResolver(upsertArchiveSchema), defaultValues: { ...archive } })
    const { mutateAsync: uploadArchiveFn, isPending: isPendingUpload } = useMutation({
        mutationFn: uploadArchive
    })
    const { mutateAsync: upsertArchiveFn, isPending: isPendingUpsert } = useMutation({
        mutationFn: upsertArchive,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.getArchives] })
            queryClient.setQueryData(['upsert-archive'], true)
        }
    })

    const submit = async (data: UpsertArchiveSchema) => {
        const formData = new FormData()
        formData.append('file', data.file)

        await uploadArchiveFn(formData).then((resp) => {
            upsertArchiveFn({ ...resp, title: data.title, transactionId: connect?.transaction?.id })
        })
    }

    return (
        <div className="flex flex-col w-full">
            <Form {...form}>
                <FormField
                    name="file"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Uploader {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    name="title"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Input {...field} placeholder="Informe um nome para o arquivo" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button className="mt-4" disabled={form.formState.isSubmitted} onClick={form.handleSubmit(submit)}>
                    {!form.formState.isSubmitting && <span>Subir arquivo</span>}
                    {form.formState.isSubmitting && <Loader2 className="animate-spin" />}
                </Button>
            </Form>
        </div>
    )
}

export { UpsertArchive }