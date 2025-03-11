'use client'

import { SelectCreatable } from "@/components/global/select.create"
import { FormField, FormItem, FormControl, Form } from "@/components/ui/form"
import { QUERY_KEY } from "@/core/keys"
import { ChannelSchema, getChannelsSchema } from "@/functions/channels"
import { getStations } from "@/functions/stations"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { usePathname } from "next/navigation"
import { useForm } from "react-hook-form"
import { UpsertChannelAnalog, upsertChannelAnalog } from "./functions"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Anchor, Edit, Nut, Pin } from "lucide-react"

const UpsertChannelsAnalog = ({ channelSchema }: { channelSchema: ChannelSchema }) => {

    const stationId = Number(usePathname().split("/")[2])

    const form = useForm<UpsertChannelAnalog>({ resolver: zodResolver(upsertChannelAnalog) })

    const { data: channelsSchema } = useQuery({
        queryKey: [QUERY_KEY.adm.getChannelsSchema, { stationId }],
        queryFn: getChannelsSchema,
        select: data => data.channelsSchema.map((c) => ({ ...c, isDefault: channelSchema.id === c.id })),
        initialData: { channelsSchema: [] }
    })

    const { data: stations } = useQuery({
        queryKey: [QUERY_KEY.getProperties],
        queryFn: getStations,
        select: data => data.stations,
        initialData: { stations: [] }
    })

    return (
        <>
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Edit />
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle></DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <Form {...form}>

                        <FormField
                            control={form.control}
                            name="channelSchemaId"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                    <FormControl>
                                        <SelectCreatable
                                            placeholder="Vincule a uma estação"
                                            options={stations.map(({ id, property }) => ({
                                                value: `${id}`, label: property.title
                                            }))}
                                            onValueChange={(values) => field.onChange(values[0])}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="stationId"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                    <FormControl>
                                        <SelectCreatable
                                            options={channelsSchema?.map(({ id, title, isDefault }) => ({
                                                value: `${id}`, label: `${title}`, icon: isDefault ? Pin : Nut
                                            }))}
                                            onValueChange={console.log}
                                        />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </Form>

                </DialogContent>

            </Dialog >
        </>

    )
}

export { UpsertChannelsAnalog }