'use client'

import { QUERY_KEY } from "@/core/keys"
import { createOneTransaction, getTransactions } from "@/functions/transactionsv2"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Textarea } from "../ui/textarea"
import { Switch } from "../ui/switch"
import { InputCalendar } from "../global/calendar"
import { Button } from "../ui/button"
import { getCompany } from "@/functions/company"
import { getBanks } from "@/functions/banks"
import { getServices } from "@/functions/services"
import { useEffect } from "react"

const upsertTransactionSchema = z.object({
    title: z.string().min(3),
    type: z.enum(['entrada', 'saída']),
    description: z.string().optional(),
    hasNfe: z.boolean().default(false),
    value: z.coerce.number(),
    billed: z.boolean().default(false),
    fileUrl: z.string().optional(),
    fromAt: z.coerce.date(),
    periodAt: z.coerce.date(),
    serviceId: z.coerce.number().optional(),
    companyId: z.coerce.number(),
    bankId: z.coerce.number()
})
type UpsertTransactionSchema = z.infer<typeof upsertTransactionSchema>

const DEFAULT: UpsertTransactionSchema = {
    title: 'Titulo',
    type: 'entrada',
    description: 'Descrição',
    hasNfe: false,
    value: 0,
    billed: false,
    fromAt: new Date(),
    periodAt: new Date(),
    companyId: 0,
    bankId: 0
}

const UpsertTransactions = () => {
    const { data: banks } = useQuery({ queryKey: ['banks'], queryFn: getBanks })
    const { data: company } = useQuery({ queryKey: ['company'], queryFn: getCompany })
    const { data: services } = useQuery({ queryKey: ['services'], queryFn: getServices })

    console.log(banks, company, services)
    const { mutateAsync: createOneTransactionFn } = useMutation({ mutationFn: createOneTransaction })
    const form = useForm<UpsertTransactionSchema>({ resolver: zodResolver(upsertTransactionSchema), defaultValues: DEFAULT })

    const submitFn = (data: UpsertTransactionSchema) => {
        // console.log(data)
        createOneTransactionFn(data)
    }

    useEffect(() => {
        console.log(form.formState.errors)
    }, [form.formState])

    return (
        <>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(submitFn)} className="flex flex-col gap-2">

                    <div className="flex gap-x-2">
                        <FormField
                            name="bankId"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="w-full flex flex-col items-center justify-center">
                                    <Select onValueChange={field.onChange} defaultValue={`${field.value}`}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="selecione o tipo do equipamento..." />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {banks?.banks.map((bank) => (
                                                <SelectItem key={bank.id} value={`${bank.id}`}>{bank.name}</SelectItem>
                                            ))}
                                            {banks?.banks.length === 0 && <p className="text-sm p-2">Nenhum banco encontrado</p>}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name="companyId"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="w-full flex flex-col items-center justify-center">
                                    <Select onValueChange={field.onChange} defaultValue={`${field.value}`}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="selecione o tipo do equipamento..." />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {company?.company.map((company) => (
                                                <SelectItem key={company.id} value={`${company.id}`}>{company.name}</SelectItem>
                                            ))}
                                            {company?.company.length === 0 && <p className="text-sm p-2">Nenhum banco encontrado</p>}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name="serviceId"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="w-full flex flex-col items-center justify-center">
                                    <Select onValueChange={field.onChange} defaultValue={`${field.value}`}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="selecione o tipo do equipamento..." />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {services?.services.map((service) => (
                                                <SelectItem key={service.id} value={`${service.id}`}>{service.title}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormField
                        name="title"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="w-full flex flex-col items-center justify-center">
                                <FormLabel>Titulo</FormLabel>
                                <FormDescription>Adicione aqui o modelo do equipamento</FormDescription>
                                <FormControl>
                                    <Input {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="flex gap-x-2">
                        <FormField
                            name="type"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="w-full flex flex-col items-center justify-center">
                                    <FormLabel>Tipo</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="selecione o tipo do equipamento..." />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {upsertTransactionSchema.shape.type._def.values.map((item) => (
                                                <SelectItem key={item} value={item}>{item}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name="value"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="w-full flex flex-col items-center justify-center">
                                    <FormLabel>Valor</FormLabel>
                                    <FormControl>
                                        <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormField
                        name="description"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="w-full flex flex-col items-center justify-center">
                                <FormLabel>Descrição</FormLabel>
                                <FormControl>
                                    <Textarea rows={3} {...field} />
                                </FormControl>
                                <FormDescription>Adicione aqui o modelo do equipamento</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        name="hasNfe"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                    <FormLabel>Emitir Nfe?</FormLabel>
                                    <FormDescription>
                                        Emitir nota fiscal, contabiliza o valor na companhia
                                    </FormDescription>
                                </div>
                                <FormControl>
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    <FormField
                        name="billed"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                    <FormLabel>Faturado?</FormLabel>
                                    <FormDescription>
                                        A transação só é contabilizada quando faturada
                                    </FormDescription>
                                </div>
                                <FormControl>
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    <FormField
                        name='fromAt'
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex flex-col pt-3">
                                <FormLabel>Data para transação</FormLabel>
                                <FormControl>
                                    <InputCalendar className="w-full" onChange={field.onChange} value={field.value} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        name='periodAt'
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex flex-col pt-3">
                                <FormLabel>Período</FormLabel>
                                <FormDescription>Informe o período da transação</FormDescription>
                                <FormControl>
                                    <InputCalendar className="w-full" onChange={field.onChange} value={field.value} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit">Salvar</Button>
                </form>
            </Form>
        </>
    )
}

export { UpsertTransactions }