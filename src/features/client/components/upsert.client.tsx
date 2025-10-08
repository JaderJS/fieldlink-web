'use client'

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { useForm, UseFormReturn } from "react-hook-form"
import { upsertClientSchema, UpsertClientSchema } from "../schemas/upsert.client.schema"
import { zodResolver } from "@hookform/resolvers/zod"
import { useClient } from "../hooks/use.client"
import { Client } from "../type"
import { useProperties } from "@/features/properties/hooks/use.properties"
import { PropertyAssignment } from "./form/property.assignment"
import { useEffect, useMemo, useRef } from "react"
import debounce from "lodash.debounce"
import { Input } from "@/components/ui/input"
import { UpsertDoc } from "@/features/doc/components/upsert.doc"
import { useUpsertDoc } from "@/features/doc/hooks/useUpsertDoc"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { IconFolderCode } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { DEFAULT_NEW_DOC } from "@/features/doc/constants/new.doc"
import { useUpsertClient } from "../hooks/use.upsert.client"
import { toast } from "sonner"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"

export const UpsertClient = ({ client }: { client: Pick<Client, "id"> }) => {

    const { data } = useClient({ client })
    const { mutateAsync: upsertDocFn } = useUpsertClient()

    const form = useForm<UpsertClientSchema>({
        resolver: zodResolver(upsertClientSchema),
        defaultValues: {
            id: data?.id,
            name: data?.name,
            propertyIds: data?.properties.map(p => String(p.id)),
            moreInfos: {
                id: data?.moreInfos?.id,
                city: data?.moreInfos?.city || "",
                state: data?.moreInfos?.state || "",
                address: data?.moreInfos?.address || "",
                phone: data?.moreInfos?.phone || "",
                zipCode: data?.moreInfos?.zipCode || "",
            }
        }
    })

    const submit = (data: UpsertClientSchema) => {
        const promise = upsertDocFn(data)
        toast.promise(promise, {
            loading: "Salvando cliente...",
            success: "Cliente salvo com sucesso!",
        })
    }

    useEffect(() => {
        console.log(form.formState.errors)
    }, [form.formState.errors])

    const handleSubmitWithDebounce = useRef(debounce(submit, 5000))

    return (
        <Form {...form} >
            <div className="p-2">
                <FormUpsertClient form={form} client={data} onAutoSave={handleSubmitWithDebounce.current} />
            </div>
        </Form>
    )
}

const FormUpsertClient = ({ form, client, onAutoSave }: { form: UseFormReturn<UpsertClientSchema>, client?: Client, onAutoSave: (data: UpsertClientSchema) => void }) => {

    const { data: properties } = useProperties()

    const { mutateAsync: upsertDoc } = useUpsertDoc()

    return (
        <>
            <FormField
                name="name"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Nome</FormLabel>
                        <FormControl>
                            <Input
                                {...field}
                                onBlur={() => {
                                    form.handleSubmit(onAutoSave)()
                                }}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="moreInfos.city"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Cidade</FormLabel>
                        <FormControl>
                            <Input
                                {...field}
                                onBlur={() => {
                                    form.handleSubmit(onAutoSave)()
                                }}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="moreInfos.state"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Estado</FormLabel>
                        <FormControl>
                            <Input
                                {...field}
                                onBlur={() => {
                                    form.handleSubmit(onAutoSave)()
                                }}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="propertyIds"
                control={form.control}
                render={({ field }) => (
                    <FormItem className="py-2">
                        <FormControl>
                            {properties?.length && (
                                <PropertyAssignment
                                    properties={properties}
                                    onChange={(ids) => {
                                        form.setValue("propertyIds", ids, { shouldDirty: true })
                                        form.handleSubmit(onAutoSave)()
                                    }}
                                    value={field.value}
                                />
                            )}
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            {!client?.doc && <Empty>
                <EmptyHeader>
                    <EmptyMedia variant={"icon"}>
                        <IconFolderCode />
                    </EmptyMedia>
                    <EmptyTitle>Nenhum documento criado</EmptyTitle>
                    <EmptyDescription>Deseja criar um novo documento para atribuir informações customizadas do seu client?</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <Button
                        onClick={() => {
                            upsertDoc({ ...DEFAULT_NEW_DOC, connect: { clientId: client?.id } })
                        }}
                    >
                        Criar documento
                    </Button>
                </EmptyContent>
            </Empty>}
            <Separator className="mt-2" />
            {client?.doc && <UpsertDoc doc={client.doc} />}
        </>
    )
}