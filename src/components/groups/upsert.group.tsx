'use client'
import { useMutation } from "@tanstack/react-query"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { upsertGroup } from "@/functions/groups"
import { upsertGroupSchema, UpsertGroupSchema } from "./functions"
import { SelectCreatable } from "../global/select.create"
import { Button } from "../ui/button"


export const UpsertGroup = ({ insertInStation, onSubmit }: { insertInStation: { id?: number }, onSubmit?: Function }) => {

    const { mutateAsync: upsertGroupFn } = useMutation({
        mutationFn: upsertGroup,
        onSuccess: () => {
            onSubmit && onSubmit()
        }
    })

    const form = useForm<UpsertGroupSchema>({
        resolver: zodResolver(upsertGroupSchema),
        defaultValues: {
            title: "",
            type: 'group',
            stationId: insertInStation.id
        }
    })

    const submit = (data: UpsertGroupSchema) => {
        console.log(data)
        upsertGroupFn(data)
    }

    const options = [{ value: 'all', label: 'Todos' }, { value: 'group', label: 'Grupo' }, { value: 'private', label: 'Privado' }]

    return (
        <>
            <Form {...form}>
                <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tipo de grupo</FormLabel>
                            <FormDescription>Qual seu grupo?</FormDescription>
                            <FormControl>
                                <SelectCreatable placeholder="Geral" options={options} onValueChange={(values) => field.onChange(values[0])} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nome</FormLabel>
                            <FormDescription>Como o grupo vai ser chamado?</FormDescription>
                            <FormControl>
                                <Input {...field} placeholder="Nome" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="identifier"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>ID</FormLabel>
                            <FormDescription>Descreva o id para o grupo</FormDescription>
                            <FormControl>
                                <Input type="number" {...field} placeholder="Ex: 10" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </Form>
            <Button onClick={form.handleSubmit(submit)}>Salvar alterações</Button>

        </>
    )
}