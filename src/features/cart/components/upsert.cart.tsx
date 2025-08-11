'use client'

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getCartById, upsertCart } from "../services/crud"
import { KEYS } from "@/core/keys"
import { useFieldArray, useForm, UseFormRegisterReturn, UseFormReturn } from "react-hook-form"
import { DEFAULT_NEW_OTHER_VALUES, DEFAULT_NEW_TRANSACTION, upsertCartSchema, UpsertCartSchema } from "../schema/schema.cart"
import { zodResolver } from "@hookform/resolvers/zod"
import debounce from "lodash.debounce"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { ViewProducts } from "@/features/product/components/view.products"
import React, { useCallback, useEffect } from "react"
import { getSuppliers } from "@/features/supplier/service/crud"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getPeriods } from "@/features/adm/services/period.crud"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { CalendarIcon, Trash } from "lucide-react"
import { RiGatsbyLine, RiNextjsLine, RiReactjsLine } from "@remixicon/react"
import MultipleSelector, { Option } from "@/components/ui/multiselect"
import { getBanks } from "@/features/adm/services/bank.crud"
import { NumberField, Input as InputAria } from "react-aria-components"
import { PopoverAnchor, PopoverContent, PopoverTrigger, Popover } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { ptBR } from "date-fns/locale"

export const UpsertCart = ({ cart }: { cart: Pick<Cart, 'id'> }) => {

    const queryClient = useQueryClient()

    const { data } = useQuery({
        queryKey: KEYS.cart.getById(cart.id),
        queryFn: () => getCartById(cart.id),
        select: data => data.cart
    })

    const { data: suppliers } = useQuery({
        queryKey: KEYS.supplier.getAll(),
        queryFn: getSuppliers,
        select: data => data.suppliers
    })

    const { data: banks } = useQuery({
        queryKey: KEYS.bank.getAll(),
        queryFn: getBanks,
        select: data => data.banks
    })

    const { data: periods } = useQuery({
        queryKey: KEYS.period.getAll(),
        queryFn: getPeriods,
        select: data => data.periods
    })

    const { mutate: upsertCartFn } = useMutation({
        mutationFn: upsertCart,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: KEYS.cart.getById(cart.id) })
        }
    })

    const form = useForm<UpsertCartSchema>({
        resolver: zodResolver(upsertCartSchema),
        mode: "onBlur",
        defaultValues: {
            id: data?.id,
            supplierId: data?.supplierId,
            total: data?.total,
            createdAt: data?.createdAt,
            productsOnCart: data?.productsOnCart,
            transactions: data?.transactions.map((transaction) => ({
                id: transaction.id,
                amount: transaction.value,
                fromAt: transaction.fromAt,
                bankId: transaction.bankId,
                periodId: transaction.periodId
            })),
            otherValues: data?.otherValues
        }
    })

    const { fields: fieldsProducts, replace: replaceProducts } = useFieldArray({ control: form.control, name: 'productsOnCart', keyName: 'key' })

    const submit = (data: UpsertCartSchema) => {
        upsertCartFn(data)
    }

    const handleSubmitWithDebounce = React.useMemo(() => debounce(submit, 1000), [])

    const handleTotal = (form: UseFormReturn<UpsertCartSchema>) => {
        const productsOnCartTotal = form.getValues('productsOnCart').reduce((acc, p) => acc + (p.price * p.quantity), 0)
        const otherValuesTotal = form.getValues('otherValues').reduce((acc, o) => acc + o.price, 0)
        const transactions = form.getValues('transactions')
        const total = productsOnCartTotal + otherValuesTotal
        form.setValue('transactions', transactions.map((t) => ({ ...t, amount: total / (transactions.length === 0 ? 1 : transactions.length) })))
        form.setValue('total', total)
    }

    return (
        <Form {...form}>
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:aspect-video bg-muted rounded flex justify-center items-center">
                    <ViewTotal form={form} onSave={handleSubmitWithDebounce} />
                </div>
                <div className="col-span-2  rounded">
                    <ViewTransaction form={form} onSave={handleSubmitWithDebounce} />
                </div>
            </section>
            <section className="space-y-6">
                <FormField
                    name="supplierId"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Fornecedor</FormLabel>
                            <Select
                                value={String(field.value)}
                                onValueChange={(value) => {
                                    field.onChange(value)
                                    form.handleSubmit(handleSubmitWithDebounce)()
                                }}
                            >
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Fornecedor" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {suppliers?.map(({ id, name }) => (
                                        <SelectItem value={String(id)} key={id}>{name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormItem>
                    )}
                />

                <FormField
                    name="productsOnCart"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <ViewProducts
                                products={field.value.map((p) => ({
                                    cost: p.price,
                                    id: p.product?.id!,
                                    name: p.product?.name!,
                                    price: p.product?.price!,
                                    stock: p.product?.stock!,
                                    pictureUrl: p.product?.pictureUrl!,
                                    order: {
                                        price: p.price,
                                        quantity: p.quantity
                                    }
                                }))}
                                onSelect={(products) => {
                                    const dataProduct = products.map((p) => ({
                                        quantity: p.order?.quantity ?? 0,
                                        price: p.order?.price ?? 0,
                                        cartId: cart.id,
                                        productId: p.id
                                    }))
                                    // const total = products.reduce((acc, p) => {
                                    //     if (!p.order) return acc
                                    //     acc += p.order.quantity * p.order.price
                                    //     return acc
                                    // }, 0)
                                    // const transactions = form.getValues('transactions')
                                    // const dataTransactions = transactions.map((t) => ({ ...t, amount: total / transactions.length }))
                                    // form.setValue('transactions', dataTransactions)
                                    // form.setValue('total', total)
                                    replaceProducts(dataProduct)
                                    handleTotal(form)
                                    form.handleSubmit(handleSubmitWithDebounce)()
                                }}
                            />
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <p className="py-4 text-2xl">Outros valores?</p>
                <ViewOtherValues form={form} onSave={handleSubmitWithDebounce} />
            </section>

        </Form>
    )
}

const ViewTotal = ({ form, onSave }: { form: UseFormReturn<UpsertCartSchema>, onSave: (data: any) => void }) => {
    return (
        <>
            <FormField
                name={`total`}
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormControl>
                            <NumberField
                                value={field.value}
                                onChange={(e) => {
                                    field.onChange(e)
                                    form.handleSubmit(onSave)()
                                }}
                                formatOptions={{
                                    style: "currency",
                                    currency: "BRL",
                                    currencySign: "accounting"
                                }}
                            >
                                <InputAria className="font-bold text-amber-600 text-center text-2xl outline-none rounded-md flex-1 px-3 py-2" />
                            </NumberField>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </>
    )
}

const ViewTransaction = ({ form, onSave }: { form: UseFormReturn<UpsertCartSchema>, onSave: (data: any) => void }) => {

    const { fields, append, update, remove, replace } = useFieldArray({ name: "transactions", control: form.control, keyName: 'key' })

    const { data: banks } = useQuery({
        queryKey: KEYS.bank.getAll(),
        queryFn: getBanks,
        select: data => data.banks
    })

    const { data: periods, isFetched: periodIsFetched } = useQuery({
        queryKey: KEYS.period.getAll(),
        queryFn: getPeriods,
        select: data => data.periods
    })

    const header = ['#', 'Período', 'Valor', 'Data', 'Banco', 'Ação']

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
                    {fields.map(({ amount, bankId, fromAt, periodId, key, id }, index) => (
                        <TableRow key={key}>
                            <TableCell>{index + 1}</TableCell>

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
                                    name={`transactions.${index}.amount`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem>
                                            <NumberField
                                                ref={field.ref}
                                                value={field.value}
                                                onChange={(e) => {
                                                    field.onChange(e)
                                                    form.handleSubmit(onSave)()
                                                }}
                                                formatOptions={{
                                                    style: "currency",
                                                    currency: "BRL",
                                                    currencySign: "accounting"
                                                }}
                                            >
                                                <FormControl>
                                                    <InputAria className="border rounded-md text-foreground flex-1 px-3 py-2" />
                                                </FormControl>
                                            </NumberField>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>

                            <TableCell>
                                <FormField
                                    control={form.control}
                                    name={`transactions.${index}.fromAt`}
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col">
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <FormControl>
                                                        <Button
                                                            variant={"outline"}
                                                            className={cn(
                                                                "w-[240px] pl-3 text-left font-normal",
                                                                !field.value && "text-muted-foreground"
                                                            )}
                                                        >
                                                            {field.value ? (
                                                                format(field.value, "PPP", { locale: ptBR })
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
                                                        onSelect={(date) => {
                                                            field.onChange(date)
                                                            form.handleSubmit(onSave)()
                                                        }}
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
                                                onValueChange={(value) => {
                                                    field.onChange(value)
                                                }}
                                            >
                                                <FormControl>
                                                    <SelectTrigger
                                                        className="[&>span_svg]:text-muted-foreground/80 [&>span]:flex [&>span]:items-center [&>span]:gap-2 [&>span_svg]:shrink-0"
                                                    >
                                                        <SelectValue placeholder="Select framework" />
                                                    </SelectTrigger>
                                                </FormControl>

                                                <SelectContent className="[&_*[role=option]>span>svg]:text-muted-foreground/80 [&_*[role=option]>span]:flex [&_*[role=option]>span]:gap-2 [&_*[role=option]>span>svg]:shrink-0">
                                                    {banks?.map(({ id, name }) => (
                                                        <SelectItem key={id} value={String(id)}>
                                                            <RiReactjsLine size={16} aria-hidden="true" />
                                                            <span className="truncate">{name}</span>
                                                        </SelectItem>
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
                                    onClick={() => {
                                        remove(index)
                                        const products = form.getValues('productsOnCart')
                                        const total = products.reduce((acc, p) => {
                                            acc += p.quantity * p.price
                                            return acc
                                        }, 0)
                                        const transactions = form.getValues('transactions')
                                        const dataTransactions = transactions.map(({ amount, ...t }) => ({ ...t, amount: total / fields.length }))
                                        replace(dataTransactions)
                                        form.handleSubmit(onSave)()
                                    }}
                                    size={"icon"}
                                    variant={"ghost"}
                                    className="text-muted-foreground"
                                >
                                    <Trash />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>

                <TableFooter>
                    <TableRow>
                        <TableCell colSpan={header.length}>
                            <Button
                                disabled={!periodIsFetched}
                                onClick={() => {
                                    append({
                                        ...DEFAULT_NEW_TRANSACTION,
                                        periodId: periods?.[0].id ?? 0,
                                        bankId: banks?.[0].id ?? 0
                                    })
                                    const products = form.getValues('productsOnCart')
                                    const total = products.reduce((acc, p) => {
                                        acc += p.quantity * p.price
                                        return acc
                                    }, 0)
                                    const transactions = form.getValues('transactions')
                                    const dataTransactions = transactions.map((t) => ({ ...t, amount: total / transactions.length }))
                                    console.log(dataTransactions)
                                    form.setValue('transactions', dataTransactions)
                                    form.handleSubmit(onSave)()
                                }}
                                variant={"link"}
                                size={"sm"}
                            >
                                New
                            </Button>
                        </TableCell>
                    </TableRow>
                </TableFooter>
            </Table>

        </>
    )
}

const ViewOtherValues = ({ form, onSave }: { form: UseFormReturn<UpsertCartSchema>, onSave: (data: any) => void }) => {
    const { fields, append, remove } = useFieldArray({ control: form.control, name: 'otherValues', keyName: 'key' })
    const header = ['#', "Nome", "Valor", "Ação"]

    const handleTotal = (form: UseFormReturn<UpsertCartSchema>) => {
        const productsOnCartTotal = form.getValues('productsOnCart').reduce((acc, p) => acc + (p.price * p.quantity), 0)
        const otherValuesTotal = form.getValues('otherValues').reduce((acc, o) => acc + o.price, 0)
        const transactions = form.getValues('transactions')
        const total = productsOnCartTotal + otherValuesTotal
        form.setValue('transactions', transactions.map((t) => ({ ...t, amount: total / (transactions.length === 0 ? 1 : transactions.length) })))
        form.setValue('total', (productsOnCartTotal + otherValuesTotal))
    }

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
                    {fields.map(({ price, name, key, id }, index) => (
                        <TableRow key={key}>
                            <TableCell>{index + 1}</TableCell>

                            {/* Name */}
                            <TableCell>
                                <FormField
                                    name={`otherValues.${index}.name`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl >
                                                <Input {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>

                            {/* Amount */}
                            <TableCell>
                                <FormField
                                    name={`otherValues.${index}.price`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem>
                                            <NumberField
                                                ref={field.ref}
                                                value={field.value}
                                                onChange={(e) => {
                                                    field.onChange(e)
                                                    handleTotal(form)
                                                    form.handleSubmit(onSave)()
                                                }}
                                                formatOptions={{
                                                    style: "currency",
                                                    currency: "BRL",
                                                    currencySign: "accounting"
                                                }}
                                            >
                                                <FormControl>
                                                    <InputAria className="outline-none rounded-md text-foreground flex-1 px-3 py-2" />
                                                </FormControl>
                                            </NumberField>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>

                            {/* Actions */}
                            <TableCell>
                                <Button
                                    onClick={() => {
                                        remove(index)
                                        handleTotal(form)
                                        form.handleSubmit(onSave)()
                                    }}
                                    size={"icon"}
                                    variant={"ghost"}
                                    className="text-muted-foreground"
                                >
                                    <Trash />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>

                <TableFooter>
                    <TableRow>
                        <TableCell colSpan={header.length}>
                            <Button
                                onClick={() => {
                                    append(DEFAULT_NEW_OTHER_VALUES)
                                    form.handleSubmit(onSave)()
                                }}
                                variant={"link"}
                                size={"sm"}
                            >
                                New
                            </Button>
                        </TableCell>
                    </TableRow>
                </TableFooter>
            </Table>

        </>
    )
}