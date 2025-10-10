'use client'

import { useProperty } from "@/features/property/hooks/use.property"
import { Property } from "../types"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { UpsertPropertySchema, upsertPropertySchema } from "../schemas/upsert.property.schema"
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useClients } from "@/features/client/hooks/useClients"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface UpsertPropertyProps {
    property: Pick<Property, "id">
}

export const UpsertProperty = ({ property }: UpsertPropertyProps) => {

    const { data } = useProperty({ property })
    const { data: clients } = useClients()

    const form = useForm<UpsertPropertySchema>({ resolver: zodResolver(upsertPropertySchema) })

    return (
        <>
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
                    name="city"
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
                    name="clientId"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <Select
                                onValueChange={(value) => field.onChange(value)}
                                value={String(field.value)}
                            >
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Cliente" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {clients?.map((client) => (
                                        <SelectItem key={client.id} value={String(client.id)}>{client.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </Form>
        </>
    )
}