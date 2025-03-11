'use client'

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { UpsertEquipmentSchema, upsertEquipmentSchema } from "./functions"
import { Form, FormControl, FormField, FormItem, FormMessage } from "../ui/form"
import { SelectCreatable } from "../global/select.create"
import { useMutation, useQuery } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"
import { getProducts } from "@/functions/productsv2"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { Equipment, upsertEquipment } from "@/functions/equipment"
import { getStations } from "@/functions/stations"
import { getChannelsSchema } from "@/functions/channels"

interface UpsertEquipmentProps {
    equipment?: Equipment
    insertInStations?: number[]
    onSubmit?: () => void
}

const UpsertEquipment = ({ equipment, insertInStations, onSubmit }: UpsertEquipmentProps) => {
    console.log(equipment)
    const { data: products } = useQuery({
        queryKey: [QUERY_KEY.adm.getProducts],
        queryFn: getProducts,
        select: data => data.products.filter((product) => true),
        initialData: { products: [], categories: [] }
    })

    const { data: stations } = useQuery({
        queryKey: [QUERY_KEY.getProperties],
        queryFn: getStations,
        select: data => data.stations.map(({ id, property }) => ({ id, property })),
        initialData: { stations: [] }
    })

    const { data: channelsSchema } = useQuery({
        queryKey: [QUERY_KEY.adm.getChannelsSchema, { stationId: equipment?.station?.[0].id ?? 0 }],
        queryFn: getChannelsSchema,
        select: data => data.channelsSchema,
        initialData: { channelsSchema: [] }
    })

    const { mutateAsync: upsertEquipmentFn } = useMutation({
        mutationFn: upsertEquipment,
        onSuccess: () => {
            onSubmit && onSubmit()
        }
    })

    const form = useForm<UpsertEquipmentSchema>({
        resolver: zodResolver(upsertEquipmentSchema),
        defaultValues: !!equipment ? {
            id: equipment?.id,
            identifier: equipment.identifier,
            nickname: equipment.nickname,
            productId: equipment.product.id,
            sn: equipment.sn,
            channelsSchema: equipment.channelSchema.map(({ id }) => id),
            insertInStations: insertInStations
        } : {
            insertInStations: insertInStations
        }
    })

    const submit = (data: UpsertEquipmentSchema) => {
        upsertEquipmentFn(data)
    }

    return (
        <>
            <Form {...form}>
                <FormField
                    name="identifier"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Input placeholder="ID" type="number" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    name="sn"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Input placeholder="Serial number" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    name="nickname"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Input placeholder="Apelido do equipamento" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    name="productId"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="w-[205px]">
                            <FormControl>
                                <SelectCreatable
                                    defaultValue={!!field.value ? [`${field.value}`] : undefined}
                                    placeholder="Selecione o produto"
                                    onValueChange={(values) => field.onChange(values[0])}
                                    options={products.map(({ id, name }) => ({ value: `${id}`, label: name }))}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    name="insertInStations"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="w-[205px]">
                            <FormControl>
                                <SelectCreatable
                                    isMulti
                                    defaultValue={!!field.value ? [`${field.value}`] : undefined}
                                    placeholder="Selecione as estações"
                                    onValueChange={(values) => field.onChange(values)}
                                    options={stations.map(({ id, property }) => ({ value: `${id}`, label: property.title }))}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    name="channelsSchema"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="w-[205px]">
                            <FormControl>
                                <SelectCreatable
                                    isMulti
                                    defaultValue={!!field.value ? [`${field.value}`] : undefined}
                                    placeholder="Selecione os esquemas"
                                    onValueChange={(values) => field.onChange(values)}
                                    options={stations.map(({ id, property }) => ({ value: `${id}`, label: property.title }))}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button onClick={form.handleSubmit(submit)}>Salvar</Button>
            </Form>

        </>
    )
}

export { UpsertEquipment }