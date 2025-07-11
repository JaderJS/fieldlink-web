'use client'

import { QUERY_KEY } from "@/core/keys"
import { getTransactions, Transaction, upsertTransaction } from "@/functions/transactions"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm } from "react-hook-form"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { InputCalendar } from "@/components/global/calendar"
import { Button } from "@/components/ui/button"
import { getCompany } from "@/functions/company"
import { getBanks } from "@/functions/banks"
import { getAllPeriods } from "@/functions/period"
// import { ViewArchives, ViewArchivesWithOutQuery } from "../archives/view.archives"
import { getArchives } from "@/functions/archives"
// import { UpsertArchive } from "../archives/upsert.archive"
// import { DEFAULT, upsertTransactionSchema, UpsertTransactionSchema } from "./functions"
// import { Editor } from "../editor/editor"
import { Editor } from "@/features/editor"
import { InputFocusMoney } from "@/components/global/Input.focus.money"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { useAuth } from "@/providers/auth"
// import { formatToBRL } from "../utils"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Pyramid } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { DEFAULT, upsertTransactionSchema, UpsertTransactionSchema } from "../services/functions"
import { SelectLinkTransactions } from "@/components/transactions/components/select"
import { ViewArchivesWithOutQuery } from "@/components/archives/view.archives"
import { UpsertArchive } from "@/components/archives/upsert.archive"
import { formatToBRL } from "@/functions/utils"
// import { SelectLinkTransactions } from "./components/select"

const UpsertTransactions = ({ transaction }: { transaction?: Transaction }) => {

    const { hasPermission, user } = useAuth()
    const queryClient = useQueryClient()
    const { data: banks } = useQuery({ queryKey: ['banks'], queryFn: getBanks })
    const { data: company } = useQuery({ queryKey: ['company'], queryFn: getCompany })
    const { data: periods } = useQuery({ queryKey: [QUERY_KEY.getPeriod], queryFn: getAllPeriods, select: data => data.periods, initialData: { periods: [] } })

    const { data: transactions } = useQuery({
        queryKey: [QUERY_KEY.adm.getTransactions],
        queryFn: getTransactions,
        select: data => data.transactions
        // select: data => data.transactions.map(({ id, value, description, fromAt, period }) => ({ id, value, description, fromAt, period }))
    })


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
            periodId: transaction.period.id,
            parentTransactionId: transaction.parentTransactionId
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
        <div className="">
            <div className="grid grid-cols-1 gap-3 ">
                <Form {...form}>
                    <div className="flex flex-wrap">
                        <div className="flex flex-auto flex-col p-4 space-y-3">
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


                            <div className="flex gap-x-2">
                                <FormField
                                    name="type"
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem className="w-full flex flex-col items-center justify-center">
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
                                        <FormControl>
                                            <Textarea rows={3} {...field} placeholder="Descrição" />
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

                            {transactions && <SelectLinkTransactions transactions={transactions} />}

                            {/* <FormField
                                name="parentTransactionId"
                                control={form.control}
                                render={({ field }) => (
                                    <FormItem>
                                        <Select defaultValue={`${field.value}`} onValueChange={field.onChange}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Vincular a uma transação" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {transactions?.map((t) => (
                                                    <SelectItem key={t.id} value={`${t.id}`}>{`${t.id} ${formatToBRL(t.value)} ${t.period.name} ${t.description}`}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            /> */}

                            <Button disabled={form.formState.isSubmitting} onClick={form.handleSubmit(submitFn)}>Salvar</Button>
                        </div>

                        <div className="flex flex-col flex-auto p-4 flex-wrap">
                            {Array.isArray(archives) && (
                                <ViewArchivesWithOutQuery archives={archives}>
                                    <UpsertArchive connect={{ transaction: { id: transaction?.id } }} />
                                </ViewArchivesWithOutQuery>
                            )}

                            <ViewGroupTransactions transaction={transaction} />

                            <FormField
                                name="content"
                                control={form.control}
                                render={({ field }) => (
                                    <FormItem className="text-muted-foreground border rounded-lg p-6 flex-auto min-h-80">
                                        <FormControl>
                                            <Editor content={field.value} onCallback={field.onChange} />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        </div>

                    </div>
                </Form>
            </div>
        </div>

    )
}

const ViewGroupTransactions = ({ transaction }: { transaction?: Transaction }) => {

    const root = transaction?.rootTransaction

    // if (!root) return null

    return (
        <section className="flex flex-wrap gap-2 pb-2">
            {root?.groupTransactions?.map(({ id, title, value, period, type }, index) => (
                <Link prefetch key={id} href={`/adm/transaction/${id}`} className="flex-1 w-full">
                    <Alert className="flex-1 w-full">
                        <Pyramid className="h-6 w-6" />
                        <AlertTitle className="flex gap-x-3 items-center">
                            <Badge className={cn(type === 'INPUT' ? 'bg-green-500' : 'bg-red-500')}>{type === "INPUT" ? "ENTRADA" : "SAIDA"}</Badge>
                        </AlertTitle>
                        <AlertDescription className="flex gap-x-4">
                            <span>{`${index + 1}/${root.groupTransactions?.length}`}</span>
                            <span>{formatToBRL(value)}</span>
                        </AlertDescription>
                    </Alert>
                </Link>

            ))}
        </section>
    )
}

const ViewParentTransactions = () => {
    return (
        <div className="flex justify-between">
            <Button variant="ghost" size="icon"><ArrowLeft /></Button>
            <Button variant="ghost" size="icon"><ArrowRight /></Button>
        </div>
    )
}


export { UpsertTransactions }