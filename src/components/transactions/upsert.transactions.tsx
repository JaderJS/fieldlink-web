'use client'

import { QUERY_KEY } from "@/core/keys"
import { Transaction, upsertTransaction } from "@/functions/transactions"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Textarea } from "../ui/textarea"
import { Switch } from "../ui/switch"
import { InputCalendar } from "../global/calendar"
import { Button } from "../ui/button"
import { getCompany } from "@/functions/company"
import { getBanks } from "@/functions/banks"
import { getAllPeriods } from "@/functions/period"
import { ViewArchives, ViewArchivesWithOutQuery } from "../archives/view.archives"
import { getArchives } from "@/functions/archives"
import { UpsertArchive } from "../archives/upsert.archive"
import { DEFAULT, upsertTransactionSchema, UpsertTransactionSchema } from "./functions"
import { Editor } from "../editor/editor"
import { InputFocusMoney } from "../global/Input.focus.money"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { useAuth } from "@/providers/auth"

const UpsertTransactions = ({ transaction }: { transaction?: Transaction }) => {

    const { hasPermission, user } = useAuth()
    const queryClient = useQueryClient()
    const { data: banks } = useQuery({ queryKey: ['banks'], queryFn: getBanks })
    const { data: company } = useQuery({ queryKey: ['company'], queryFn: getCompany })
    const { data: periods } = useQuery({ queryKey: [QUERY_KEY.getPeriod], queryFn: getAllPeriods, select: data => data.periods, initialData: { periods: [] } })

    const { data: archives } = useQuery({
        queryKey: [QUERY_KEY.getArchives, { filters: { transaction: { id: transaction?.id } } }],
        queryFn: getArchives,
        select: data => data.archives
    })

    const { mutateAsync: upsertTransactionFn } = useMutation({
        mutationFn: upsertTransaction,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getTransactions] })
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
            periodId: transaction.period.id
        } : DEFAULT
    })

    const submitFn = (data: UpsertTransactionSchema) => {
        if (!!user && !hasPermission(user, 'transactions', 'create')) {
            toast.error("Você não tem permissão para isso")
        }

        const promise = upsertTransactionFn(data)
        toast.promise(promise, { loading: 'Salvando alterações' })
    }

    return (
        <div className="grid grid-cols-1 gap-3 w-full ">
            <Form {...form}>
                <div className="flex flex-wrap gap-3">
                    <div className="flex flex-auto p-4 flex-col space-y-3">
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
                        </div>

                        <FormField
                            name="title"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="w-full flex flex-col items-center justify-center">
                                    <FormLabel>Titulo</FormLabel>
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
                                        <Select
                                            onValueChange={field.onChange}
                                            defaultValue={field.value}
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
                                        <FormLabel>Valor</FormLabel>
                                        <FormControl>
                                            {/* <Input {...field} /> */}
                                            <InputFocusMoney value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} />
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
                            name='periodId'
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="flex flex-col pt-3">
                                    <FormLabel>Período</FormLabel>
                                    <Select defaultValue={`${field.value}`} onValueChange={field.onChange}>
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
                        <Button disabled={form.formState.isSubmitting} onClick={form.handleSubmit(submitFn)}>Salvar</Button>
                    </div>
                    <div className="flex flex-col flex-auto flex-wrap">
                        {Array.isArray(archives) && (
                            <ViewArchivesWithOutQuery archives={archives}>
                                <UpsertArchive connect={{ transaction: { id: transaction?.id } }} />
                            </ViewArchivesWithOutQuery>
                        )}
                        <FormField
                            name="content"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="text-muted-foreground border rounded-lg p-6 flex-auto min-h-80">
                                    <FormControl>
                                        <Editor content={field.value} onChange={field.onChange} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>

                </div>
            </Form>


        </div>
    )
}

export { UpsertTransactions }