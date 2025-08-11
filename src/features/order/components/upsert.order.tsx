'use client'

import { KEYS } from "@/core/keys"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { deleteOrder, getOrderById, upsertOrder } from "../services/crud"
import { Controller, FieldValues, useFieldArray, useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { DEFAULT_NEW_TRANSACTION_IN_ORDER, upsertOrderSchema, UpsertOrderSchema } from "../schema/upsert.schema"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import debounce from "lodash.debounce"
import { ViewProducts } from "@/features/product/components/view.products"
import { memo, useEffect, useMemo } from "react"
import { toast } from "sonner"
import { DEFAULT, DEFAULT_NEW_SALE } from "../constants/new.order"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarIcon, Cog, DollarSign, MoreVertical, Newspaper, PanelsTopLeftIcon, RefreshCcw, Trash, Wrench } from "lucide-react"
import { useAuth } from "@/providers/auth"
import { recalculateTotalFn, recalculateTotalInWork, recalculateTotalWithTotalFn } from "../services/utils"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxList, ComboboxTrigger } from "@/components/ui/kibo-ui/combobox"
import { cn } from "@/lib/utils"
import { Editor } from "@/features/editor"
import { NumberField, Input as InputAria } from "react-aria-components"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getBanks } from "@/features/adm/services/bank.crud"
import { getPeriods } from "@/features/adm/services/period.crud"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Calendar } from "@/components/ui/calendar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useRouter, useSearchParams } from "next/navigation"
import { GeneratePDFInOrder } from "./assets/generate.pdf"
import { getClients } from "@/features/client/service/crud"

export const UpsertOrder = ({ id }: { id: number }) => {
    const queryClient = useQueryClient()
    const { data } = useQuery({
        queryKey: KEYS.order.getById(id),
        queryFn: () => getOrderById(id),
        select: data => data.order,
    })
    const { data: banks } = useQuery({
        queryKey: KEYS.bank.getAll(),
        queryFn: getBanks,
        select: data => data.banks
    })
    const { data: periods } = useQuery({
        queryKey: KEYS.period.getAll(),
        queryFn: getPeriods,
        select: data => data.periods,
    })

    const { mutateAsync: upsertOrderFn } = useMutation({
        mutationFn: upsertOrder,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: KEYS.order.getById(id) })
        }
    })

    const form = useForm<UpsertOrderSchema>({
        resolver: zodResolver(upsertOrderSchema),
        defaultValues: {
            id: data?.id,
            clientId: data?.clientId,
            title: data?.title,
            total: data?.total,
            discount: data?.discount,
            transactions: data?.transactions.length !== 0 ? data?.transactions.map(t => ({ ...t, price: t.value })) : DEFAULT.transactions.map((transaction) => ({
                ...transaction,
                bankId: banks?.[0]?.id ?? 0,
                periodId: periods?.[0]?.id ?? 0,
            })),
            sales: data?.sales?.map((sale) => ({
                id: sale.id,
                createdAt: sale.createdAt,
                total: sale.total,
                productsOnSale: sale.productsOnSale?.map((productOnSale) => ({
                    saleId: productOnSale.saleId,
                    productId: productOnSale.productId,
                    order: productOnSale.quantity,
                    price: productOnSale.price,
                    quantity: productOnSale.quantity,
                    product: productOnSale.product
                }))
            })),
            works: data?.works?.map((work) => ({
                id: work.id,
                total: work.total,
                otherValues: work.otherValues,
                content: work.content,
                sales: work.sales?.map((sale) => ({
                    id: sale.id,
                    createdAt: sale.createdAt,
                    total: sale.total,
                    productsOnSale: sale.productsOnSale?.map((productOnSale) => ({
                        saleId: productOnSale.saleId,
                        productId: productOnSale.productId,
                        order: productOnSale.quantity,
                        price: productOnSale.price,
                        quantity: productOnSale.quantity,
                        product: productOnSale.product
                    }))
                }))
            })),
            otherValues: data?.otherValues
        }
    })


    const submit = (data: UpsertOrderSchema) => {
        const promise = upsertOrderFn(data)
        toast.promise(promise, { loading: "Salvando...", success: "Ordem de serviço salva com sucesso!", error: "Erro ao salvar a ordem de serviço" })
    }

    const debouncedSave = debounce(submit, 1000)

    useEffect(() => { console.log(form.formState.errors) }, [form.formState])

    return (
        <div className="flex-1 flex flex-col">
            <Form {...form}>
                <FormUpsertOrder
                    form={form}
                    onAutoSave={(data) => debouncedSave(data)}
                />
            </Form>
        </div>
    )
}

interface FormProps<T extends FieldValues> {
    form: UseFormReturn<T>
    onAutoSave: (data: T) => void
    className?: string
}

const FormUpsertOrder = ({ form, onAutoSave }: FormProps<UpsertOrderSchema>) => {
    const searchParams = useSearchParams()
    const router = useRouter()

    const tabs = searchParams.get('tab') || 'work'

    const works = form.watch('works')
    const sales = form.watch('sales')
    const otherValues = form.watch('otherValues')

    const handleTabChange = (newTab: string) => {
        const params = new URLSearchParams(searchParams)
        params.set('tab', newTab)
        router.push(`?${params.toString()}`, { scroll: false })
    }

    return (
        <>
            <div className="p-2 flex flex-col h-full">
                <div className="grid auto-rows-min gap-2 grid-cols-1 lg:grid-cols-3">
                    <PanelOrder form={form} onAutoSave={onAutoSave} />
                </div>

                <section className="flex flex-col w-full gap-6 pt-2 h-full">
                    <Tabs defaultValue={tabs} onValueChange={handleTabChange}>
                        <ScrollArea>
                            <TabsList className="text-foreground mb-3 h-auto gap-2 rounded-none border-b bg-transparent px-0 py-1">
                                <TabsTrigger
                                    value="work"
                                    className="hover:bg-accent hover:text-foreground data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent relative after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                                >
                                    <Wrench
                                        className="-ms-0.5 me-1.5 opacity-60"
                                        size={16}
                                        aria-hidden="true"
                                    />
                                    Trabalhos
                                    {Array.isArray(works) && works.length !== 0 && <Badge
                                        className="bg-primary/15 ms-1.5 min-w-5 px-1"
                                        variant="secondary"
                                    >
                                        {works?.length}
                                    </Badge>}
                                </TabsTrigger>

                                <TabsTrigger
                                    value="sell"
                                    className="hover:bg-accent hover:text-foreground data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent relative after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                                >
                                    <DollarSign
                                        className="-ms-0.5 me-1.5 opacity-60"
                                        size={16}
                                        aria-hidden="true"
                                    />
                                    Vendas
                                    {Array.isArray(sales) && sales.length !== 0 && <Badge
                                        className="bg-primary/15 ms-1.5 min-w-5 px-1"
                                        variant="secondary"
                                    >
                                        {sales?.length}
                                    </Badge>}
                                </TabsTrigger>

                                <TabsTrigger
                                    value="otherValues"
                                    className="hover:bg-accent hover:text-foreground data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent relative after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                                >
                                    <MoreVertical
                                        className="-ms-0.5 me-1.5 opacity-60"
                                        size={16}
                                        aria-hidden="true"
                                    />
                                    Outros valores
                                    {Array.isArray(otherValues) && otherValues.length !== 0 && <Badge
                                        className="bg-primary/15 ms-1.5 min-w-5 px-1"
                                        variant="secondary"
                                    >
                                        {otherValues?.length}
                                    </Badge>}
                                </TabsTrigger>
                                <TabsTrigger
                                    value="config"
                                    className="hover:bg-accent hover:text-foreground data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent relative after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                                >
                                    <Cog
                                        className="-ms-0.5 me-1.5 opacity-60"
                                        size={16}
                                        aria-hidden="true"
                                    />
                                    Configurações
                                </TabsTrigger>
                            </TabsList>
                        </ScrollArea>

                        <TabsContent value="work" className="h-full">
                            <FormWorks form={form} onAutoSave={onAutoSave} className="h-full" />
                        </TabsContent>
                        <TabsContent value="sell">
                            <FormSeals form={form} onAutoSave={onAutoSave} className="h-full" />
                        </TabsContent>
                        <TabsContent value="otherValues" className="h-full">
                            <FormOtherValuesInOrder form={form} onAutoSave={onAutoSave} />
                        </TabsContent>
                        <TabsContent value="config" className="h-full">
                            <PanelConfig form={form} onAutoSave={onAutoSave} />
                        </TabsContent>
                    </Tabs>
                </section>
            </div>
        </>

    )
}

const PanelOrder = ({ form, onAutoSave }: { form: UseFormReturn<UpsertOrderSchema>, onAutoSave: (data: UpsertOrderSchema) => void }) => {

    const { data: clients } = useQuery({
        queryKey: KEYS.client.getAll(),
        queryFn: getClients,
        select: data => data.clients,
        initialData: { clients: [] }
    })
    const data = form.watch()
    const totalWithDiscount = data.total
    const totalWithoutDiscount = totalWithDiscount * (1 / (1 - data.discount))

    return (
        <>
            <div className="flex flex-col justify-center items-center p-6 lg:p-0 rounded-xl bg-muted relative h-full">
                <Button
                    className="absolute top-1 right-1"
                    variant="outline"
                    onClick={() => recalculateTotalFn(form)}
                    size="icon"
                >
                    <RefreshCcw />
                </Button>
                <FormField
                    control={form.control}
                    name={`total`}
                    render={({ field }) => (
                        <FormItem >
                            {form.watch('discount') !== 0 && <NumberField
                                className={"absolute bottom-2 -left-10"}
                                value={totalWithDiscount}
                                formatOptions={{
                                    currency: "BRL",
                                    style: "currency"
                                }}
                            >
                                <InputAria
                                    className={cn("text-xl text-center outline-none text-yellow-600 font-extrabold")}
                                />
                            </NumberField>}
                            <FormControl>
                                <NumberField
                                    {...field}
                                    value={form.watch('discount') === 0 ? field.value : totalWithoutDiscount}
                                    onChange={(value) => {
                                        field.onChange(value)
                                        recalculateTotalWithTotalFn(form, { total: value })
                                        form.handleSubmit(onAutoSave)()
                                    }}
                                    formatOptions={{
                                        currency: "BRL",
                                        style: "currency"
                                    }}
                                >
                                    <InputAria
                                        className={cn("text-3xl text-center outline-none text-yellow-600 font-bold", form.watch('discount') !== 0 && "line-through")}
                                    />
                                </NumberField>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    name="discount"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <NumberField
                                    {...field}
                                    onChange={(value) => {
                                        field.onChange(value)
                                        recalculateTotalWithTotalFn(form, { total: form.getValues('total') })
                                        form.handleSubmit(onAutoSave)()
                                    }}
                                    formatOptions={{
                                        maximumFractionDigits: 2,
                                        minimumFractionDigits: 0,
                                        style: "percent"
                                    }}
                                >
                                    <InputAria placeholder="Desconto" className={"text-xs text-center outline-none text-emerald-600 font-bold"} />
                                </NumberField>
                            </FormControl>
                            <FormMessage className="text-xs" />
                        </FormItem>
                    )}
                />

            </div>
            <div className="col-span-2 flex justify-center items-center rounded-xl bg-muted">
                <FormTransactions form={form} onAutoSave={onAutoSave} />
            </div>
            <div className="flex justify-center items-center rounded-xl bg-muted p-3 lg:p-2 lg:col-span-2">
                <FormField
                    control={form.control}
                    name={`clientId`}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Cliente</FormLabel>
                            <Combobox
                                type="clients"
                                data={clients.map(({ id, name }) => ({ value: String(id), label: name }))}
                                value={String(field.value)}
                                onValueChange={(value) => {
                                    console.log(value)
                                    field.onChange(value)
                                    form.handleSubmit(onAutoSave)()
                                }}
                            >
                                <FormControl>
                                    <ComboboxTrigger className="w-full" />
                                </FormControl>
                                <ComboboxContent>
                                    <ComboboxInput />
                                    <ComboboxEmpty />
                                    <ComboboxList>
                                        <ComboboxGroup>
                                            {clients.map(({ id, name }) => (
                                                <ComboboxItem key={id} value={String(id)}>{id} {name}</ComboboxItem>
                                            ))}
                                        </ComboboxGroup>
                                    </ComboboxList>
                                </ComboboxContent>
                            </Combobox>
                            <FormDescription>Informe o cliente ao qual a ordem de serviço será encaminhada</FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            <div className="flex justify-center items-center rounded-xl bg-muted">
                <GeneratePDFInOrder form={form} onAutoSave={onAutoSave} />
            </div>
        </>

    )
}

const FormTransactions = ({ form, onAutoSave }: FormProps<UpsertOrderSchema>) => {

    const { fields, append, remove } = useFieldArray({ control: form.control, name: "transactions", keyName: "key" })

    const header = ['#', 'Período', 'Valor', 'Data', 'Banco', 'Ação']

    const { data: banks } = useQuery({
        queryKey: KEYS.bank.getAll(),
        queryFn: getBanks,
        select: data => data.banks
    })

    const { data: periods } = useQuery({
        queryKey: KEYS.period.getAll(),
        queryFn: getPeriods,
        select: data => data.periods,
    })

    return (
        <>
            <FormField
                name="transactions"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormControl>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        {header.map((head) => (
                                            <TableHead key={head}>{head}</TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {fields.map((transaction, index) => (
                                        <TableRow key={transaction.key}>
                                            <TableCell className="text-muted-foreground">{index + 1} x</TableCell>

                                            {/* Period */}
                                            <TableCell>
                                                <FormField
                                                    name={`transactions.${index}.periodId`}
                                                    control={form.control}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <Select
                                                                value={String(field.value)}
                                                                onValueChange={(value) => {
                                                                    field.onChange(Number(value))
                                                                    form.handleSubmit(onAutoSave)()
                                                                }}
                                                            >
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Período" />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {periods?.map(({ id, name }) => (
                                                                        <SelectItem key={id} value={String(id)}>{name}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </TableCell>

                                            {/* Amount */}
                                            <TableCell>
                                                <FormField
                                                    name={`transactions.${index}.price`}
                                                    control={form.control}
                                                    render={({ field }) => (
                                                        <FormItem className="">
                                                            <FormControl>
                                                                <NumberField
                                                                    {...field}
                                                                    onChange={(value) => {
                                                                        field.onChange(value)
                                                                        form.handleSubmit(onAutoSave)()
                                                                    }}
                                                                    formatOptions={{
                                                                        style: "currency",
                                                                        currency: "BRL"
                                                                    }}>
                                                                    <InputAria className={"pt-2 w-full   outline-none"} />
                                                                </NumberField>
                                                            </FormControl>
                                                            <FormMessage className="text-[0.6rem] line-clamp-1" />
                                                        </FormItem>
                                                    )}
                                                />
                                            </TableCell>

                                            {/* From at */}
                                            <TableCell>
                                                <FormField
                                                    name={`transactions.${index}.fromAt`}
                                                    control={form.control}
                                                    render={({ field }) => (
                                                        <FormItem className="flex flex-col">
                                                            <Popover>
                                                                <PopoverTrigger asChild>
                                                                    <FormControl>
                                                                        <Button
                                                                            variant={"outline"}
                                                                            className={cn(
                                                                                "pl-3 text-left font-normal bg-muted",
                                                                                !field.value && "text-muted-foreground"
                                                                            )}
                                                                        >
                                                                            {field.value ? (
                                                                                format(field.value, "P", { locale: ptBR })
                                                                            ) : (
                                                                                <span>Pick a date</span>
                                                                            )}
                                                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                                        </Button>
                                                                    </FormControl>
                                                                </PopoverTrigger>
                                                                <PopoverContent className="w-auto p-0" align="start">
                                                                    <Calendar
                                                                        mode="single"
                                                                        selected={field.value}
                                                                        onSelect={field.onChange}
                                                                        disabled={(date) =>
                                                                            date < new Date("1900-01-01")
                                                                        }
                                                                        captionLayout="dropdown"
                                                                    />
                                                                </PopoverContent>
                                                            </Popover>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </TableCell>

                                            {/* Bank */}
                                            <TableCell>
                                                <FormField
                                                    name={`transactions.${index}.bankId`}
                                                    control={form.control}
                                                    render={({ field }) => (
                                                        <FormItem>
                                                            <Select
                                                                value={String(field.value)}
                                                                onOpenChange={(value) => {
                                                                    field.onChange(Number(value))
                                                                    form.handleSubmit(onAutoSave)()
                                                                }}
                                                            >
                                                                <FormControl>
                                                                    <SelectTrigger>
                                                                        <SelectValue placeholder="Banco" />
                                                                    </SelectTrigger>
                                                                </FormControl>
                                                                <SelectContent>
                                                                    {banks?.map(({ id, name }) => (
                                                                        <SelectItem key={id} value={String(id)}>{name}</SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                            <FormMessage />
                                                        </FormItem>
                                                    )}
                                                />
                                            </TableCell>

                                            {/* Actions */}
                                            <TableCell>
                                                <Button
                                                    variant={"ghost"}
                                                    size={"icon"}
                                                    className="text-muted-foreground"
                                                    onClick={() => {
                                                        remove(index)
                                                        form.handleSubmit(onAutoSave)()
                                                    }}
                                                >
                                                    <Trash />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                                <TableFooter>
                                    <TableRow>
                                        <TableCell colSpan={header.length - 1}></TableCell>
                                        <TableCell>
                                            <Button
                                                onClick={() => {
                                                    append({ ...DEFAULT_NEW_TRANSACTION_IN_ORDER, periodId: periods?.[0].id ?? 0 })
                                                }}
                                                variant="link"
                                            >
                                                New
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                </TableFooter>
                            </Table>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </>
    )
}

const FormWorks = ({ form, onAutoSave, className }: FormProps<UpsertOrderSchema>) => {

    const { user, hasPermission } = useAuth()
    const works = useFieldArray({ control: form.control, name: "works", keyName: 'key' })

    if (works.fields.length === 0) {
        return (
            <div className="flex flex-col justify-center items-center h-full gap-y-2">
                <Label>Deseja adicionar um novo trabalho a essa ordem?</Label>
                <Button onClick={() => works.append({ total: 0, content: "<p>Descreva o trabalho aqui</p>" })}>Novo trabalho</Button>
            </div>
        )
    }

    return (
        <div className={cn("flex flex-col justify-start items-center gap-2", className)}>
            <Button className="w-full" variant="outline" onClick={() => works.append({ total: 0, content: "<p>Descreva o trabalho aqui</p>" })}>Novo trabalho </Button>
            {works.fields.map((work, index) => (
                <Card key={work.key} className="w-full">
                    <CardHeader>
                        <CardTitle></CardTitle>
                        <CardDescription># {work.id}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-0">
                        <FormField
                            control={form.control}
                            name={`works.${index}.content`}
                            render={({ field }) => (
                                <FormItem className="bg-muted rounded">
                                    <FormControl>
                                        <Editor
                                            className="text-muted-foreground"
                                            content={field.value}
                                            onCallback={(content) => {
                                                field.onChange(content)
                                                form.handleSubmit(onAutoSave)()
                                            }}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormSalesInWork form={form} onAutoSave={onAutoSave} index={index} />
                        <FormOtherValuesInWork form={form} onAutoSave={onAutoSave} index={index} />
                    </CardContent>
                    <CardFooter className="flex justify-between">
                        <FormField
                            name={`works.${index}.total`}
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="flex items-center gap-2">
                                    <FormControl>
                                        <NumberField
                                            {...field}
                                            value={field.value}
                                            onChange={(value) => {
                                                field.onChange(value)
                                                recalculateTotalWithTotalFn(form, { total: value })
                                                form.handleSubmit(onAutoSave)()
                                            }}
                                            formatOptions={{
                                                currency: "BRL",
                                                style: "currency"
                                            }}
                                        >
                                            <InputAria className={"text-yellow-600 outline-none"} />
                                        </NumberField>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {user && <Button
                            size={"icon"}
                            variant={"ghost"}
                            className="text-muted-foreground"
                            disabled={!hasPermission(user, 'work', 'delete')}
                            onClick={() => {
                                works.remove(index)
                                recalculateTotalFn(form)
                                form.handleSubmit(onAutoSave)()
                            }}>
                            <Trash />
                        </Button>}
                    </CardFooter>

                </Card>
            ))}
        </div>

    )
}

const FormOtherValuesInOrder = ({ form, onAutoSave }: FormProps<UpsertOrderSchema>) => {
    const { user, hasPermission } = useAuth()
    const otherValues = useFieldArray({ control: form.control, name: "otherValues", keyName: 'key' })

    const header = ['#', 'Nome', 'Valor', 'Ação']

    const recalculateTotalFn = (form: UseFormReturn<UpsertOrderSchema>) => {
        const otherValuesTotal = form.getValues('otherValues')?.reduce((acc, { price }) => {
            acc += price
            return acc
        }, 0) ?? 0

        const salesTotal = form.getValues('sales')?.reduce((acc, sale) => {
            acc += sale.total ?? 0
            return acc
        }, 0) ?? 0
        const worksTotal = form.getValues('works')?.reduce((acc, work) => {
            acc += work.total ?? 0
            return acc
        }, 0) ?? 0
        const total = salesTotal + worksTotal + otherValuesTotal
        console.log(otherValuesTotal)
        form.setValue('total', total, { shouldDirty: true, shouldValidate: true })
    }

    const total = form.watch('otherValues')?.reduce((acc, { price }) => {
        acc += price
        return acc
    }, 0) ?? 0

    return (
        <>
            <Table>
                <TableHeader>
                    <TableRow>
                        {header.map((head) => (
                            <TableHead key={head}>{head}</TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {otherValues.fields.map((otherValue, index) => (
                        <TableRow key={otherValue.key}>
                            <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                            <TableCell>
                                <FormField
                                    control={form.control}
                                    name={`otherValues.${index}.name`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <Input {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>
                            <TableCell>
                                <FormField
                                    control={form.control}
                                    name={`otherValues.${index}.price`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <NumberField
                                                    {...field}
                                                    value={field.value}
                                                    onChange={(value) => {
                                                        field.onChange(value)
                                                        recalculateTotalFn(form)
                                                        form.handleSubmit(onAutoSave)()
                                                    }}
                                                    formatOptions={{
                                                        currency: "BRL",
                                                        style: "currency"
                                                    }}
                                                >
                                                    <InputAria className={"outline-none text-yellow-600 font-bold"} />
                                                </NumberField>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>
                            <TableCell>
                                <Button
                                    variant={"ghost"}
                                    size={"icon"}
                                    className="text-muted-foreground"
                                    onClick={() => {
                                        otherValues.remove(index)
                                        recalculateTotalFn(form)
                                        form.handleSubmit(onAutoSave)()
                                    }}
                                // disabled={!hasPermission(user, 'order', 'delete')}
                                >
                                    <Trash />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter>
                    <TableRow>
                        <TableCell colSpan={header.length - 3}></TableCell>
                        <TableCell>Total</TableCell>
                        <TableCell>
                            <NumberField
                                value={total}
                                formatOptions={{
                                    style: "currency",
                                    currency: "BRL"
                                }}
                                className="text-yellow-600 font-bold"
                            >
                                <InputAria className={"outline-none"} />
                            </NumberField>
                        </TableCell>
                        <TableCell>
                            <Button
                                onClick={() => {
                                    otherValues.append({ name: '', price: 0 })
                                    form.handleSubmit(onAutoSave)()
                                }}
                                variant="link"
                            >
                                Novo
                            </Button>
                        </TableCell>
                    </TableRow>
                </TableFooter>
            </Table>
        </>
    )
}

const FormOtherValuesInWork = ({ form, onAutoSave, index }: FormProps<UpsertOrderSchema> & { index: number }) => {
    const { user, hasPermission } = useAuth()
    const otherValues = useFieldArray({ control: form.control, name: `works.${index}.otherValues`, keyName: 'key' })

    return (
        <>
            {otherValues.fields.length === 0 && <Button
                variant={"link"}
                onClick={() => otherValues.append({ name: 'Outro valor', price: 0 })}
            >
                Adicionar outro valor
            </Button>}

            {otherValues.fields.length !== 0 && <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Valor</TableHead>
                        <TableHead>Ação</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {otherValues.fields.map((otherValue, index_) => (
                        <TableRow key={otherValue.key}>
                            <TableCell className="text-muted-foreground">{index_ + 1}</TableCell>
                            <TableCell>
                                <FormField
                                    name={`works.${index}.otherValues.${index_}.name`}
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
                            </TableCell>
                            <TableCell>
                                <FormField
                                    name={`works.${index}.otherValues.${index_}.price`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <NumberField
                                                    {...field}
                                                    value={field.value}
                                                    onChange={(value) => {
                                                        field.onChange(value)
                                                        recalculateTotalInWork(form, { index, index_ })
                                                        recalculateTotalFn(form)
                                                        form.handleSubmit(onAutoSave)()
                                                    }}
                                                    formatOptions={{
                                                        currency: "BRL",
                                                        style: "currency"
                                                    }}
                                                >
                                                    <InputAria className={"outline-none text-yellow-600"} />
                                                </NumberField>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>
                            <TableCell>
                                <Button
                                    variant={"ghost"}
                                    size={"icon"}
                                    className="text-muted-foreground"
                                    onClick={() => {
                                        otherValues.remove(index_)
                                        recalculateTotalInWork(form, { index, index_ })
                                        recalculateTotalFn(form)
                                        form.handleSubmit(onAutoSave)()
                                    }}
                                >
                                    <Trash />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter>
                    <TableRow>
                        <TableCell colSpan={3}></TableCell>
                        <TableCell>
                            <Button
                                size={"icon"}
                                onClick={() => {
                                    otherValues.append({ name: 'Outro valor', price: 0 })
                                    recalculateTotalFn(form)
                                    form.handleSubmit(onAutoSave)()
                                }}
                                variant="link"
                            >
                                Novo
                            </Button>
                        </TableCell>
                    </TableRow>
                </TableFooter>
            </Table>}
        </>
    )
}

const FormSalesInWork = ({ form, onAutoSave, index }: FormProps<UpsertOrderSchema> & { index: number }) => {
    const { user, hasPermission } = useAuth()
    const sales = useFieldArray({ control: form.control, name: `works.${index}.sales`, keyName: 'key' })

    const recalculateContent = ({ form, products }: { form: UseFormReturn<UpsertOrderSchema>, products: ProductWithOptionalOrder[] }) => {
        const content = form.getValues(`works.${index}.content`) || ""

        const htmlProducts = products.map(({ name, order }) => {
            const quantity = order?.quantity ?? 1
            const price = order?.price ?? 0
            const formatted = new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL',
            }).format(price)
            return `<p>${name} - ${quantity} x ${formatted}</p>`
        }).join('')

        const newSection = `<product-section html="${encodeURIComponent(htmlProducts)}"></product-section>`

        const updatedContent = content.match(/<product-section[^>]*>.*?<\/product-section>/i)
            ? content.replace(/<product-section[^>]*>.*?<\/product-section>/i, newSection)
            : `${content}\n${newSection}`

        form.setValue(`works.${index}.content`, updatedContent, {
            shouldDirty: true,
            shouldValidate: true,
        })
    }

    return (
        <>
            <Button
                disabled={sales.fields.length > 0}
                variant={"link"}
                onClick={() => sales.append(DEFAULT_NEW_SALE)}
            >
                Adicionar venda
            </Button>

            {sales.fields.map((sale, index_) => (
                <Card key={sale.key}>
                    <CardHeader>
                        <CardTitle></CardTitle>
                        <CardDescription>{!!sale.id ? `# ${sale.id}` : ""}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <FormField
                            name={`works.${index}.sales.${index_}`}
                            control={form.control}
                            render={({ field }) => {
                                const products = field.value.productsOnSale?.map((p) => ({
                                    ...p.product,
                                    order: {
                                        quantity: p.quantity,
                                        price: p.price
                                    }
                                })) ?? []
                                return (
                                    <FormItem>
                                        <FormControl>
                                            {products && <ViewProducts
                                                products={products}
                                                onSelect={(products) => {
                                                    console.log(products)
                                                    const total = products.reduce((acc, product) => {
                                                        acc += (product.order?.price ?? 0) * (product?.order?.quantity ?? 1)
                                                        return acc
                                                    }, 0)
                                                    sales.update(index, {
                                                        id: sale.id,
                                                        total,
                                                        content: field.value.content,
                                                        productsOnSale: products.map((product) => ({
                                                            price: product.order?.price ?? 0,
                                                            quantity: product.order?.quantity ?? 0,
                                                            product,
                                                        })),
                                                    })
                                                    // recalculateContent({ form, products: products })
                                                    recalculateTotalInWork(form, { index, index_ })
                                                    recalculateTotalFn(form)
                                                    form.handleSubmit(onAutoSave)()
                                                }}
                                            />}
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )
                            }}
                        />
                    </CardContent>

                    <CardFooter className="flex justify-between">
                        <FormField
                            control={form.control}
                            name={`works.${index}.sales.${index_}.total`}
                            render={({ field }) => (
                                <FormItem className="flex gap-1 items-center">
                                    <FormLabel htmlFor={`sales.${index}.total`}>Total parcial</FormLabel>
                                    <FormControl>
                                        <NumberField
                                            {...field}
                                            onChange={(value) => {
                                                field.onChange(value)
                                                recalculateTotalInWork(form, { index, index_ })
                                                form.handleSubmit(onAutoSave)()
                                            }}
                                            formatOptions={{
                                                currency: "BRL",
                                                style: "currency"
                                            }}
                                        >
                                            <InputAria className={"text-yellow-600"} />
                                        </NumberField>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {!!user && <Button
                            size={"icon"}
                            className="text-muted-foreground"
                            variant={"ghost"}
                            onClick={() => {
                                sales.remove(index_)
                                recalculateTotalInWork(form, { index, index_ })
                                recalculateTotalFn(form)
                                form.handleSubmit(onAutoSave)()
                            }}
                            disabled={!hasPermission(user, 'order', 'delete')}
                        >
                            <Trash />
                        </Button>}
                    </CardFooter>

                </Card>
            ))}

        </>
    )
}

const FormSeals = ({ form, onAutoSave, className }: FormProps<UpsertOrderSchema>) => {

    const { user, hasPermission } = useAuth()
    const sales = useFieldArray({ control: form.control, name: "sales", keyName: 'key' })

    if (sales.fields.length === 0) {
        return (
            <div className="flex flex-col justify-center items-center h-full gap-y-2">
                <Label>Deseja adicionar uma nova venda a essa ordem?</Label>
                <Button onClick={() => sales.append(DEFAULT_NEW_SALE)}>Nova venda</Button>
            </div>
        )
    }

    return (
        <div className={cn("flex flex-col justify-start items-center gap-2", className)}>
            <Button variant={"outline"} onClick={() => sales.append(DEFAULT_NEW_SALE)}>Nova venda</Button>
            {sales.fields.map((sale, index) => (
                <Card key={sale.key} className="w-full">
                    <CardHeader>
                        <CardTitle></CardTitle>
                        <CardDescription>{!!sale.id ? `# ${sale.id}` : ""}</CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2">
                        <FormField
                            name={`sales.${index}.content`}
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="bg-muted rounded">
                                    <Editor
                                        className="bg-muted rounded text-muted-foreground"
                                        content={field.value}
                                        onCallback={(content) => {
                                            field.onChange(content)
                                            form.handleSubmit(onAutoSave)()
                                        }}
                                    />
                                    <FormMessage />
                                </FormItem>
                            )} />
                        <FormField
                            name={`sales.${index}`}
                            control={form.control}
                            render={({ field }) => {
                                const products = field.value.productsOnSale?.map((p) => ({
                                    ...p.product,
                                    stock: p.product.stock < 0 ? 0 : p.product.stock,
                                    order: {
                                        quantity: p.quantity,
                                        price: p.price
                                    }
                                })) ?? []
                                return (
                                    <FormItem>
                                        <FormControl>
                                            {products && <ViewProducts
                                                products={products}
                                                onSelect={(products) => {
                                                    const total = products.reduce((acc, product) => {
                                                        acc += product.price * (product?.order?.quantity ?? 1)
                                                        return acc
                                                    }, 0)

                                                    const newProducts = {
                                                        id: sale.id,
                                                        total,
                                                        content: field.value.content,
                                                        productsOnSale: products.map((product) => ({
                                                            price: product.order?.price ?? 0,
                                                            quantity: ((product.order?.quantity ?? 0) < 0 || ((product.order?.quantity ?? 0) === 0)) ? 1 : (product.order?.quantity ?? 0),
                                                            product,
                                                        }))
                                                    }

                                                    console.log(newProducts)
                                                    sales.update(index, {
                                                        id: sale.id,
                                                        total,
                                                        content: field.value.content,
                                                        productsOnSale: products.map((product) => ({
                                                            price: product.order?.price ?? 0,
                                                            quantity: (product.order?.quantity ?? 0) < 0 ? 1 : (product.order?.quantity ?? 0),
                                                            product,
                                                        })),
                                                    })

                                                    const totalSales = products.reduce((acc, { order }) => {
                                                        acc += (order?.price ?? 1) * (order?.quantity ?? 1)
                                                        return acc
                                                    }, 0)

                                                    recalculateTotalFn(form)
                                                    form.setValue(`sales.${index}.total`, totalSales, { shouldDirty: true, shouldValidate: true })
                                                    form.handleSubmit(onAutoSave)()
                                                }
                                                }
                                            />}
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )
                            }}
                        />
                    </CardContent>

                    <CardFooter className="flex justify-between">
                        <FormField
                            control={form.control}
                            name={`sales.${index}.total`}
                            render={({ field }) => (
                                <FormItem className="flex gap-1 items-center">
                                    <FormLabel htmlFor={`sales.${index}.total`}>Total parcial</FormLabel>
                                    <FormControl>
                                        <NumberField
                                            {...field}
                                            onChange={(value) => {
                                                field.onChange(value)
                                                recalculateTotalFn(form)
                                                form.handleSubmit(onAutoSave)()
                                            }}
                                            formatOptions={{
                                                currency: "BRL",
                                                style: "currency"
                                            }}
                                        >
                                            <InputAria className={"text-yellow-600 outline-none"} />
                                        </NumberField>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {!!user && <Button
                            size={"icon"}
                            onClick={() => {
                                sales.remove(index)
                                recalculateTotalFn(form)
                                form.handleSubmit(onAutoSave)()
                            }}
                            disabled={!hasPermission(user, 'order', 'delete')}
                        >
                            <Trash />
                        </Button>}
                    </CardFooter>

                </Card>
            ))}

        </div>
    )
}

const PanelConfig = ({ form, onAutoSave }: FormProps<UpsertOrderSchema>) => {
    const { user, hasPermission } = useAuth()
    const { push } = useRouter()

    const { mutateAsync: deleteOrderFn } = useMutation({
        mutationFn: (id: number) => deleteOrder(id),
        onSuccess: () => {
            push('/order')
        },
    })

    return (
        <>
            <FormField
                name="title"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Titulo</FormLabel>
                        <FormControl>
                            <Input
                                {...field}
                                onBlur={(e) => {
                                    field.onChange(e.target.value)
                                    form.handleSubmit(onAutoSave)()
                                }}
                            />
                        </FormControl>
                        <FormDescription>
                            Título da ordem, ex: "Ordem de serviço #123"
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <div className="flex justify-between p-12 rounded-lg bg-destructive/50">
                <div className="flex flex-col">
                    <Label>Excluir ordem?</Label>
                    <span>Tem certeza que deseja fazer isso? Isso é irreversível</span>
                </div>
                {!!user && <Button
                    disabled={!hasPermission(user, 'order', 'delete')}
                    size={"icon"}
                    variant={"destructive"}
                    onClick={() => deleteOrderFn(form.getValues('id') ?? 0)}
                >
                    <Trash />
                </Button>}
            </div>
        </>
    )
}