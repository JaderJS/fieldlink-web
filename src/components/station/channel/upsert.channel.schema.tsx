'use client'
import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm, UseFormReturn } from "react-hook-form"
import { upsertChannelAnalog, UpsertChannelAnalog, UpsertChannelSchema_, upsertChannelSchema_ } from "./functions"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Editor } from "@/components/editor/editor"
import { Switch } from "@/components/ui/switch"
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"
import { getProperties } from "@/functions/properties"
import { getStations } from "@/functions/stations"
import { Table } from "@/components/ui/table"
import { usePathname } from "next/navigation"
import { SelectCreatable } from "@/components/global/select.create"
import { ChannelSchema, getChannelsSchema, upsertChannelSchema } from "@/functions/channels"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Plus } from "lucide-react"
import { getEquipments } from "@/functions/equipment"

const UpsertChannelSchema = ({ channelSchema }: { channelSchema?: ChannelSchema }) => {

    const stationId = Number(usePathname().split("/")[2])

    const queryClient = useQueryClient()

    const form = useForm<UpsertChannelSchema_>({
        resolver: zodResolver(upsertChannelSchema_),
        defaultValues: !!channelSchema ? {
            id: channelSchema.id,
            title: channelSchema.title,
            content: channelSchema.content,
            equipmentsIds: channelSchema.equipments?.map(({ id }) => id)
        } : { title: "", content: "" }
    })

console.log(channelSchema)

    const { data: equipments } = useQuery({
        queryKey: [QUERY_KEY.adm.getEquipments],
        queryFn: getEquipments,
        select: data => data.equipments,
        initialData: { equipments: [] }
    })

    const { mutateAsync: upsertChannelSchemaFn } = useMutation({
        mutationFn: upsertChannelSchema,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getChannelsSchema] })
        }
    })

    const submit = (data: UpsertChannelSchema_) => {
        upsertChannelSchemaFn({ stationId, body: data })
    }

    return (
        <>
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="ghost" size="icon"><Plus /></Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Esquema do canal</DialogTitle>
                        <DialogDescription>Descreva aqui o esquema dos canais</DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                        <FormField
                            name="title"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name="content"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Editor content={field.value} onChange={field.onChange} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name="equipmentsIds"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Equipamentos</FormLabel>
                                    <FormDescription>Aqui podem ser encontrados os equipamentos que fazem parte desse esquema de canais</FormDescription>
                                    <FormControl>
                                        <SelectCreatable
                                            isMulti
                                            defaultValue={field.value?.map((id) => String(id))}
                                            options={equipments?.map(({ id, nickname }) => ({ value: `${id}`, label: nickname }))}
                                            onValueChange={field.onChange}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <Button variant="confirm" onClick={form.handleSubmit(submit)}>Salvar</Button>
                    </Form>
                </DialogContent>

            </Dialog>

        </>
    )
}



export { UpsertChannelSchema }