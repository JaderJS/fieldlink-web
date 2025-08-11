'use client'

import { KEYS, QUERY_KEY } from "@/core/keys"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm, UseFormReturn } from "react-hook-form"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { InputCalendar } from "@/components/global/calendar"
import { Button } from "@/components/ui/button"
import { Editor } from "@/features/editor"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { useAuth } from "@/providers/auth"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Pyramid } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { formatToBRL } from "@/functions/utils"
import { useMemo } from "react"
import debounce from "lodash.debounce"
import { getBanks } from "@/features/adm/services/bank.crud"
import { getPeriods } from "@/features/adm/services/period.crud"
import { upsertTransactionSchema, UpsertTransactionSchema } from "@/features/adm/schemas/transaction.schema"
import { NumberField, Input as InputAria } from "react-aria-components"
import { getCompanies } from "@/features/adm/services/company.crud"
import { getTransactions, upsertTransaction } from "@/features/adm/services/transaction.crud"

const UpsertTransactions = ({ transaction }: { transaction?: Transaction }) => {

    const { hasPermission, user } = useAuth()
    const queryClient = useQueryClient()

    const { mutateAsync: upsertTransactionFn } = useMutation({
        mutationFn: upsertTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: KEYS.transaction.getAll() })
        }
    })


    const form = useForm<UpsertTransactionSchema>({
        resolver: zodResolver(upsertTransactionSchema),
        defaultValues: !!transaction ? {
            id: transaction.id,
            title: transaction.title,
            description: transaction.description || "",
            hasNfe: transaction.hasNfe,
            bankId: transaction.bank.id,
            companyId: 1,
            fromAt: transaction.fromAt,
            content: transaction.content,
            type: transaction.type,
            value: transaction.value,
            billed: transaction.billed,
            periodId: transaction.period.id,
        } : {}
    })

    const submit = (data: UpsertTransactionSchema) => {
        if (!!user && !hasPermission(user, 'transactions', 'create')) {
            toast.error("Você não tem permissão para isso")
        }

        const promise = upsertTransactionFn(data)
        toast.promise(promise, { loading: 'Salvando alterações' })
    }

    const handleSubmitWithDebounce = useMemo(() => debounce(submit, 1000), [])

    return (
        <div className="">
            <div className="grid grid-cols-1 gap-3 ">
                <Form {...form}>
                    <UpsertFormTransactions form={form} onSave={handleSubmitWithDebounce} />
                </Form>
            </div>
        </div>

    )
}

const UpsertFormTransactions = ({ form, onSave }: { form: UseFormReturn<UpsertTransactionSchema>, onSave: (data: any) => void }) => {

    const { data: banks } = useQuery({ queryKey: KEYS.bank.getAll(), queryFn: getBanks })
    const { data: companies } = useQuery({ queryKey: KEYS.company.getAll(), queryFn: getCompanies, select: data => data.companies })
    const { data: periods } = useQuery({ queryKey: KEYS.period.getAll(), queryFn: getPeriods, select: data => data.periods, initialData: { periods: [] } })
    const { data: transactions } = useQuery({
        queryKey: KEYS.transaction.getAll(),
        queryFn: getTransactions,
        select: data => data.transactions
    })


    // const { data: archives } = useQuery({
    //     queryKey: KEYS.archive.getAll(),
    //     queryFn: getArchives,
    //     // select: data => data.archives
    // })

    return (
        <>
            <div className="flex flex-wrap">
                <div className="flex flex-auto flex-col p-4 space-y-3">
                    <FormField
                        name="title"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="w-full flex flex-col items-center justify-center">
                                <FormControl>
                                    <Input
                                        placeholder="Titulo"
                                        {...field}
                                        onBlur={() => {
                                            field.onBlur()
                                            form.handleSubmit(onSave)()
                                        }}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="flex gap-x-2">
                        <FormField
                            name="bankId"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="w-full flex flex-col items-center justify-center">
                                    <Select
                                        onValueChange={(value) => {
                                            field.onChange(value)
                                            form.handleSubmit(onSave)()
                                        }}
                                        value={String(field.value)}
                                    >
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
                                    <Select
                                        onValueChange={(value) => {
                                            field.onChange(value)
                                            form.handleSubmit(onSave)()
                                        }}
                                        value={String(field.value)}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="selecione o tipo do equipamento..." />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {companies?.map((company) => (
                                                <SelectItem key={company.id} value={`${company.id}`}>{company.name}</SelectItem>
                                            ))}
                                            {companies?.length === 0 && <p className="text-sm p-2">Nenhum banco encontrado</p>}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>


                    <div className="flex gap-x-2">
                        <FormField
                            name="type"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="w-full flex flex-col items-center justify-center">
                                    <Select
                                        onValueChange={(value) => {
                                            field.onChange(value)
                                            form.handleSubmit(onSave)()
                                        }}
                                        value={field.value}
                                    >
                                        <FormControl>
                                            <SelectTrigger
                                                className={cn(
                                                    "text-white",
                                                    field.value === 'INPUT' ? "bg-emerald-500" : "bg-red-500"
                                                )}
                                            >
                                                <SelectValue placeholder="selecione o tipo de transação..." />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="INPUT">Entrada</SelectItem>
                                            <SelectItem value="OUTPUT">Saída</SelectItem>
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
                                    <FormControl>
                                        <NumberField
                                            {...field}
                                            onChange={(value) => {
                                                field.onChange(value)
                                                form.handleSubmit(onSave)()
                                            }}
                                            formatOptions={{
                                                currency: "BRL",
                                                style: "currency"
                                            }}
                                        >
                                            <InputAria />
                                        </NumberField>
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
                                <FormControl>
                                    <Textarea
                                        {...field}
                                        rows={3}
                                        onChange={(value) => {
                                            field.onChange(value)
                                            form.handleSubmit(onSave)()
                                        }}
                                        placeholder="Descrição"
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        name="hasNfe"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-xs">
                                <div className="space-y-0.5">
                                    <FormLabel>Emitir Nfe?</FormLabel>
                                    <FormDescription>
                                        Emitir nota fiscal, contabiliza o valor na companhia
                                    </FormDescription>
                                </div>
                                <FormControl>
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={(value) => {
                                            field.onChange(value)
                                            form.handleSubmit(onSave)()
                                        }}
                                    />
                                </FormControl>
                            </FormItem>
                        )}
                    />

                    <FormField
                        name="billed"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-xs">
                                <div className="space-y-0.5">
                                    <FormLabel>Faturado?</FormLabel>
                                    <FormDescription>
                                        A transação só é contabilizada quando faturada
                                    </FormDescription>
                                </div>
                                <FormControl>
                                    <Switch
                                        checked={field.value}
                                        onCheckedChange={(value) => {
                                            field.onChange(value)
                                            form.handleSubmit(onSave)()
                                        }}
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
                        name='periodId'
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex flex-col pt-3">
                                <FormLabel>Período</FormLabel>
                                <Select
                                    value={String(field.value)}
                                    onValueChange={(value) => {
                                        field.onChange(value)
                                        form.handleSubmit(onSave)()
                                    }}
                                >
                                    <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Período" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {periods.map(({ id, name }) => (
                                            <SelectItem key={id} value={`${id}`}>{name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>

                                <FormMessage />
                            </FormItem>
                        )}
                    />


                    {/* <Button disabled={form.formState.isSubmitting} onClick={form.handleSubmit(submitFn)}>Salvar</Button> */}
                </div>

                <div className="flex flex-col flex-auto p-4 flex-wrap">
                    {/* {Array.isArray(archives) && (
                        <ViewArchivesWithOutQuery archives={archives}>
                            <UpsertArchive connect={{ transaction: { id: transaction?.id } }} />
                        </ViewArchivesWithOutQuery>
                    )} */}

                    {/* <ViewGroupTransactions transaction={transaction} /> */}

                    <FormField
                        name="content"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="text-muted-foreground border rounded-lg p-6 flex-auto min-h-80">
                                <FormControl>
                                    <Editor
                                        content={field.value}
                                        onCallback={(value) => {
                                            field.onChange(value)
                                            form.handleSubmit(onSave)()
                                        }} />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                </div>

            </div>
        </>
    )
}




export { UpsertTransactions }