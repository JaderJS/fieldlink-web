'use client'

import { QUERY_KEY } from "@/core/keys"
import { getOrders, getProducts, Order, upsertOrder } from "@/functions/productsv2"
import { useMutation, useQuery } from "@tanstack/react-query"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { useFieldArray, useForm, UseFormRegisterReturn, UseFormReturn, useWatch } from "react-hook-form"
import { DEFAULT_OTHER_VALUES, DEFAULT_TRANSACTION, upsertOrderSchema, UpsertOrderSchema } from "./functions"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Check, Trash } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { getClients } from "@/functions/clients"
import { formatToBRL } from "../utils"
import { Switch } from "../ui/switch"
import { Label } from "../ui/label"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
import { InputFocusMoney } from "../global/Input.focus.money"
import { useEffect, useMemo, useRef } from "react"
import { toast } from "sonner"
import { getAllPeriods } from "@/functions/period"
import { cn } from "@/lib/utils"
// import { Product, ViewProductsOrderWithOutQuery } from "../products/view.products.order2"
import { InputCalendar } from "../global/calendar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs"
import { getBanks } from "@/functions/banks"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../ui/table"
import { Product, ViewProductsWithOutQuery } from "../products/view.products"

const UpsertSell = ({ order }: { order?: Order }) => {

    const { mutateAsync: upsertSellFn } = useMutation({
        mutationFn: upsertOrder,
        onSuccess: () => {

        }
    })

    const form = useForm<UpsertOrderSchema>({
        resolver: zodResolver(upsertOrderSchema),
        defaultValues: {
            id: order?.id,
            clientId: order?.client.id,
            status: order?.status,
            total: order?.transactions.reduce((acc, t) => acc + t.value, 0),
            products: order?.products.map((p) => ({
                id: p.product.id,
                price: p.price,
                quantity: p.quantity
            })),
            otherValues: order?.otherValues.map(({ id, name, price }) => ({
                id, name, price
            })),
            payment: {
                bankId: order?.transactions?.[0].bankId,
                method: order?.transactions.length === 0 ? 'INTEGRAL' : 'INSTALLMENTS',
                transactions: order?.transactions.map((t) => ({ id: t?.id, periodId: t.periodId, fromAt: t.fromAt, value: t.value }))
            }
        },
    })

    const submit = (data: UpsertOrderSchema) => {
        const promise = upsertSellFn(data)
        toast.promise(promise, { loading: 'Carregando venda...' })
    }

    const transactions = useWatch({ control: form.control, name: "payment.transactions" })
    const products = useWatch({ control: form.control, name: "products" })
    const otherValues = useWatch({ control: form.control, name: 'otherValues' })

    const total = useMemo(() => {
        const totalProducts = products?.reduce((acc, p) => acc + (p.quantity * p.price), 0) || 0
        const totalOtherValues = otherValues?.reduce((acc, v) => acc + v.price, 0) || 0

        return totalProducts + totalOtherValues
    }, [transactions, products, otherValues])

    form.setValue('total', total)

    return (
        <>
            <Form {...form}>
                <FormDetailsService form={form} />
                <FormUpsertSell form={form} />
                <Button className="w-full mt-6" variant="confirm" onClick={form.handleSubmit(submit)}>Salvar</Button>
            </Form>
        </>
    )
}

const FormDetailsService = ({ form }: { form: UseFormReturn<UpsertOrderSchema> }) => {

    return (
        <div className="grid auto-rows-min gap-4 md:grid-cols-2 grid-cols-1">
            <div className="aspect-video rounded-xl bg-muted/50 flex flex-col justify-center items-center p-3">
                <FormPaymentService form={form} />
            </div>
            <div className=" aspect-video rounded-xl bg-muted/50 flex flex-col justify-center items-center">
                <FormStatusService form={form} />
            </div>
        </div>
    )
}

const FormPaymentService = ({ form }: { form: UseFormReturn<UpsertOrderSchema> }) => {

    const { data: periods } = useQuery({
        queryKey: [QUERY_KEY.getPeriod],
        queryFn: getAllPeriods,
        select: data => data.periods
    })

    const { data: banks } = useQuery({
        queryKey: [QUERY_KEY.getBanks],
        queryFn: getBanks,
        select: data => data.banks
    })

    const { fields, append, update, remove } = useFieldArray({ control: form.control, name: 'payment.transactions', keyName: 'cuid' })


    const products = useWatch({ control: form.control, name: "products" })
    const otherValues = useWatch({ control: form.control, name: 'otherValues' })
    const totalProducts = products?.reduce((acc, p) => acc + (p.quantity * p.price), 0) || 0
    const totalOtherValues = otherValues?.reduce((acc, v) => acc + v.price, 0) || 0
    const total = totalOtherValues + totalProducts
    // const total = Math.round((
    //     form.watch('works')
    //         .reduce((acc, { products, otherValues }) => {
    //             const totalProducts = Number(products?.reduce((acc, { quantity, price }) => acc + (quantity * price), 0) ?? 0)
    //             const totalOtherValues = Number(otherValues?.reduce((acc, { price }) => acc + price, 0) ?? 0)
    //             return acc + (totalProducts + totalOtherValues)
    //         }, 0)
    // ) * 100) / 100


    const handleValue = (index: number, newValue: number) => {

        const remainingTotal = total - newValue
        fields.map((f, index_) => {
            // update(index_, { ...f, value: remainingTotal / (fields.length - 1) })
            form.setValue(`payment.transactions.${index_}`, { ...f, value: remainingTotal / (fields.length - 1) })
        })

        const newField = fields.find((_, index_) => index_ === index)
        if (newField) {
            // update(index, { ...newField, value: newValue })
            form.setValue(`payment.transactions.${index}`, { ...newField, value: newValue })
        }
    }

    useEffect(() => {
        fields.map((f, index_) => {
            form.setValue(`payment.transactions.${index_}`, { ...f, value: total / fields.length })
        })
    }, [total, fields.length])

    return (

        <Tabs defaultValue="total" className="w-full h-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="total">Total</TabsTrigger>
                <TabsTrigger value="installments">Parcelas</TabsTrigger>
            </TabsList>
            <TabsContent value="installments" className="flex flex-col space-y-1">
                <FormField
                    name="payment.bankId"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <Select
                                defaultValue={field.value === 0 ? undefined : String(field.value)}
                                onValueChange={field.onChange}
                            >
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione o banco" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {banks?.map(({ id, name }) => (
                                        <SelectItem key={id} value={`${id}`}>{name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormItem>
                    )}
                />

                {fields.length !== 0 && <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>#</TableHead>
                            <TableHead>Período</TableHead>
                            <TableHead>Agendando para?</TableHead>
                            <TableHead>Valor</TableHead>
                            <TableHead>Ação</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {fields.map(({ id, periodId, fromAt, value }, index) => (
                            <TableRow key={index}>
                                <TableCell>{index + 1}</TableCell>
                                <TableCell>
                                    <FormField
                                        name={`payment.transactions.${index}.periodId`}
                                        control={form.control}
                                        render={({ field }) => (
                                            <FormItem>
                                                <Select
                                                    defaultValue={field.value === 0 ? '' : String(field.value)}
                                                    onValueChange={(value) => field.onChange(`${value}`)}
                                                >
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Selecione o período" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {periods?.map(({ id, name }) => (
                                                            <SelectItem value={`${id}`} key={id}>{name}</SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                </TableCell>
                                <TableCell>
                                    <FormField
                                        name={`payment.transactions.${index}.fromAt`}
                                        control={form.control}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <InputCalendar value={field.value} onChange={(value) => field.onChange(value)} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </TableCell>
                                <TableCell>
                                    <FormField
                                        name={`payment.transactions.${index}.value`}
                                        control={form.control}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <InputFocusMoney value={field.value} onChange={(e) => handleValue(index, +e.target.value)} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Button
                                        className=""
                                        variant="destructive"
                                        size="icon"
                                        disabled={index === 0}
                                        onClick={() => remove(index)}
                                    >
                                        <Trash />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                    <TableFooter>
                        <TableRow>
                            <TableCell colSpan={4}>Total</TableCell>
                            <TableCell className="text-yellow-600 font-bold">{formatToBRL(total)}</TableCell>
                        </TableRow>
                    </TableFooter>
                </Table>}
                <Button variant="link" onClick={() => append(DEFAULT_TRANSACTION)}>Adicionar parcela</Button>
            </TabsContent>
            <TabsContent value="total" className="h-full flex flex-col items-center justify-center">
                <FormField
                    name="total"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <InputFocusMoney
                                    className="text-5xl font-bold text-yellow-500"
                                    value={field.value}
                                    onChange={(e) => field.onChange(Number(e.target.value))}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <p className="text-muted-foreground">Valor sugerido a ser cobrado</p>
            </TabsContent>

        </Tabs>

    )
}

const FormStatusService = ({ form }: { form: UseFormReturn<UpsertOrderSchema> }) => {
    return (
        <>
            <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Status da ordem...</FormLabel>
                        <FormControl>
                            <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex flex-col text-white dark:text-black font-bold"
                            >
                                <FormItem className="block w-full space-x-3 space-y-0">
                                    <FormControl>
                                        <RadioGroupItem value="STARTED" className="peer hidden" />
                                    </FormControl>
                                    <FormLabel
                                        className="text-center bg-primary block cursor-pointer rounded-md p-2 hover:bg-green-500 peer-aria-checked:bg-green-500"
                                    >
                                        Iniciado
                                    </FormLabel>
                                </FormItem>
                                <FormItem className="block w-full space-x-3 space-y-0">
                                    <FormControl>
                                        <RadioGroupItem value="PENDING" className="peer hidden" />
                                    </FormControl>
                                    <FormLabel className="text-center bg-primary block cursor-pointer rounded-md p-2 hover:bg-yellow-500 peer-aria-checked:bg-yellow-500">
                                        Processando
                                    </FormLabel>
                                </FormItem>
                                <FormItem className="block w-full space-x-3 space-y-0">
                                    <FormControl>
                                        <RadioGroupItem value="FINISHED" className="peer hidden" />
                                    </FormControl>
                                    <FormLabel className="text-center bg-primary block cursor-pointer rounded-md p-2 hover:bg-blue-500 peer-aria-checked:bg-blue-500">
                                        Finalizado
                                    </FormLabel>
                                </FormItem>
                                <FormItem className="block w-full space-x-3 space-y-0">
                                    <FormControl>
                                        <RadioGroupItem value="DROPPED" className="peer hidden" />
                                    </FormControl>
                                    <FormLabel className="text-center bg-primary block cursor-pointer rounded-md p-2 hover:bg-slate-500 peer-aria-checked:bg-slate-500">
                                        Finalizado
                                    </FormLabel>
                                </FormItem>
                            </RadioGroup>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </>
    )
}

const FormPayment = ({ form }: { form: UseFormReturn<UpsertOrderSchema> }) => {

    const { data: periods } = useQuery({
        queryKey: [QUERY_KEY.getPeriod],
        queryFn: getAllPeriods,
        select: data => data.periods,
        placeholderData: { periods: [] }
    })

    const isInstallment = form.watch('payment.method') === 'INSTALLMENTS'

    const { fields, append, remove } = useFieldArray({ control: form.control, name: 'payment.transactions', keyName: 'cuid' })

    const total = !isNaN(form.watch('total')) ? form.watch('total') : 0

    const handleValue = (index: number, newValue: number, total: number) => {

        const remainingTotal = total - newValue
        fields.map((f, index_) => {
            form.setValue(`payment.transactions.${index_}`, { ...f, value: remainingTotal / (fields.length - 1) })
        })

        const newField = fields.find((_, index_) => index_ === index)
        if (newField) {
            form.setValue(`payment.transactions.${index}`, { ...newField, value: newValue })
        }
    }

    useEffect(() => {

        const defaultValues = form.formState.defaultValues
        const touch = form.formState.touchedFields
        console.log(touch)
        if (total === defaultValues?.total) return
        fields.forEach((f, i) => {
            form.setValue(`payment.transactions.${i}`, { ...f, value: total / fields.length })
        })
    }, [total, fields.length])

    return (
        <div className="p-3">

            {isInstallment && (
                <div className="flex flex-col justify-center items-center gap-1 border rounded-lg p-6">
                    {fields.map(({ id }, index) => (
                        <div className="flex items-center gap-x-3" key={index}>
                            <span>{index + 1} X </span>
                            <FormField
                                name={`payment.transactions.${index}.value`}
                                control={form.control}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <InputFocusMoney
                                                className={'text-2xl font-bold'}
                                                value={field.value}
                                                onChange={(e) => handleValue(index, +e.target.value, total)}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                name={`payment.transactions.${index}.periodId`}
                                control={form.control}
                                render={({ field }) => (
                                    <FormItem>
                                        <Select defaultValue={`${field.value}`} onValueChange={field.onChange}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Selecione um período" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {periods?.map(({ id, name }) => (
                                                    <SelectItem key={id} value={`${id}`}>{name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                name={`payment.transactions.${index}.fromAt`}
                                control={form.control}
                                render={({ field }) => (
                                    <FormItem>
                                        <InputCalendar value={field.value} onChange={field.onChange} />
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button size="icon" variant="destructive" onClick={() => remove(index)}>
                                <Trash />
                            </Button>
                        </div>
                    ))}
                    <Button onClick={() => append(DEFAULT_TRANSACTION)}>Adicionar parcela</Button>
                </div>
            )}

            <FormField
                control={form.control}
                name="payment.method"
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            <FormLabel>Deseja parcelar a ordem?</FormLabel>
                            <FormDescription>
                                Parcelando a ordem, você pode escolher melhor os valores
                            </FormDescription>
                        </div>
                        <FormControl>
                            <Switch
                                checked={field.value === 'INSTALLMENTS'}
                                onCheckedChange={() => field.onChange(field.value === 'INSTALLMENTS' ? 'INTEGRAL' : 'INSTALLMENTS')}
                            />
                        </FormControl>
                    </FormItem>
                )}
            />

        </div>
    )
}

const FormUpsertSell = ({ form }: { form: UseFormReturn<UpsertOrderSchema> }) => {

    const otherValues = useFieldArray({ control: form.control, name: 'otherValues', keyName: 'cuid' })
    const products = useFieldArray({ control: form.control, name: 'products', keyName: 'cuid' })

    const { data: clients } = useQuery({
        queryKey: [QUERY_KEY.adm.getClients],
        queryFn: getClients,
        select: data => data.clients,
    })

    const { data, dataUpdatedAt } = useQuery({
        queryKey: [QUERY_KEY.adm.getProducts],
        queryFn: getProducts,
        select: data => data.products,
    })

    const products_: Product[] | undefined = data?.map(({ ...p }) => ({
        ...p,
        quantity: products.fields.find(({ id }) => id === p.id)?.quantity ?? 0,
        value: products.fields.find(({ id }) => id === p.id)?.price ?? p.price
    }))

    return (
        <>

            <FormField
                name={`clientId`}
                control={form.control}
                render={({ field }) => (
                    <FormItem className="w-full py-3">
                        <FormLabel>Qual o cliente?</FormLabel>
                        <Select defaultValue={`${field.value}`} onValueChange={field.onChange}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione o cliente" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {clients?.map(({ id, name }) => (
                                    <SelectItem key={id} value={`${id}`}>{name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="products"
                control={form.control}
                render={() => (
                    <FormItem className="py-3">
                        <FormControl>
                            {Array.isArray(products_) && products_.length > 0 && (
                                <ViewProductsWithOutQuery
                                    key={dataUpdatedAt}
                                    products={products_}
                                    onSelect={(p) => products.replace(p.map(({ id, quantity, value }) => ({ id, quantity, price: value })))}
                                />
                            )}
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <div className="space-y-1">

                {otherValues.fields.map((field, index) => (
                    <div key={index} className="flex gap-x-1">
                        <FormField
                            name={`otherValues.${index}.name`}
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="w-full">
                                    <FormControl>
                                        <Input {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name={`otherValues.${index}.price`}
                            control={form.control}
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input type="number" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button variant="destructive" size="icon" onClick={() => otherValues.remove(index)}>
                            <Trash />
                        </Button>
                    </div>
                ))}
                <Button
                    className="w-full"
                    variant="ghost"
                    onClick={() => otherValues.append(DEFAULT_OTHER_VALUES)}
                >
                    Adicionar outros valores?
                </Button>
            </div>
        </>
    )
}

export { UpsertSell }