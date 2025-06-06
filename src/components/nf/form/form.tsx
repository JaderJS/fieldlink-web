import { zodResolver } from "@hookform/resolvers/zod"
import { useFieldArray, useForm, UseFormReturn } from "react-hook-form"
import { NfSchema, nfSchema } from "./functions"
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useQuery } from "@tanstack/react-query"
import { KEYS, QUERY_KEY } from "@/core/keys"
import { getClients } from "@/functions/clients"


export const NfForm = () => {

    const form = useForm<NfSchema>({
        resolver: zodResolver(nfSchema),
    })

    const { fields: itemFields, append: appendItem } = useFieldArray({
        control: form.control,
        name: "itens",
    })

    const { fields: otherValueFields, append: appendOther } = useFieldArray({
        control: form.control,
        name: "otherValues",
    })

    return (
        <Form {...form}>
            <form>
                <NfFormClient form={form} />
            </form>
        </Form>
    )
}

const NfFormClient = ({ form }: { form: UseFormReturn<NfSchema> }) => {

    const { data: clients, } = useQuery({
        queryKey: KEYS.client.getAll(),
        queryFn: getClients,
        select: data => data.clients
    })

    const handleSelectClient = (value: string) => {
        form.setValue('client.id', Number(value))
    }

    return (
        <FormField
            name="client.id"
            control={form.control}
            render={({ field }) => (
                <FormItem>
                    <Select defaultValue={field.value?.toString()} onValueChange={handleSelectClient}>
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o cliente" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {clients?.map(client => (
                                <SelectItem key={client.id} value={client.id.toString()}>
                                    {client.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </FormItem>

            )}
        />
    )
}