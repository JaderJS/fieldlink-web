'use client'

import { useForm } from "react-hook-form"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { zodResolver } from "@hookform/resolvers/zod"
import { UpsertChannelSchema, upsertChannelSchema } from "./functions"
import { Switch } from "../ui/switch"
import { Input } from "../ui/input"
import { Editor } from "../editor/editor"
import { SelectCreatable } from "../global/select.create"

const UpsertChannel = () => {

    const form = useForm<UpsertChannelSchema>({ resolver: zodResolver(upsertChannelSchema) })

    const submit = (data: UpsertChannelSchema) => {
        console.log(data)
    }

    return (
        <>
            <Form {...form}>
                <FormField
                    name="type"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <FormLabel>Canal {field.value}</FormLabel>
                                <FormDescription>
                                    Tipo do canal
                                </FormDescription>
                            </div>
                            <FormControl>
                                <Switch
                                    checked={field.value === 'digital' ? true : false}
                                    onCheckedChange={() => field.onChange(field.value === 'digital' ? 'analog' : 'digital')}
                                />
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


                {form.watch('type') === 'digital' && <FormField
                    name="channelSchema.groupId"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <SelectCreatable options={[]} onValueChange={(values) => field.onChange(values[0])} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />}



            </Form>
        </>
    )
}

export { UpsertChannel }