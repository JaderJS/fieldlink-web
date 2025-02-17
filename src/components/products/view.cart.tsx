'use client'

import { QUERY_KEY } from "@/core/keys"
import { createPurchase, getProducts, getSuppliers, Products } from "@/functions/productsv2"
import { useMutation, useQuery } from "@tanstack/react-query"
import { MultiSelect } from "../ui/multi-select"
import { useEffect, useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { z } from "zod"
import { useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import { Minus, Plus } from "lucide-react"
import Image from "next/image"
import { Input } from "../ui/input"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { getBanks } from "@/functions/banks"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { formatToBRL } from "../utils"

interface CartProductProps extends Products {
    quantity: number
    price: number
}

const cartSchema =
    z.object({
        products: z.array(z.object({
            id: z.coerce.number(),
            name: z.string(),
            pictureUrl: z.string(),
            quantity: z.coerce.number(),
            price: z.coerce.number()
        })),
        others: z.array(z.object({
            name: z.string(),
            price: z.coerce.number()
        })).optional(),
        supplierId: z.coerce.number(),
        payment: z.object({
            method: z.enum(['INTEGRAL', 'INSTALLMENT', 'OTHERS']),
            bankId: z.coerce.number(),
            installments: z.object({
                count: z.coerce.number().min(1).max(12),
            }).optional()
        })
    })

type CartSchema = z.infer<typeof cartSchema>

const ViewCart = () => {

    const { push } = useRouter()

    const { data } = useQuery({ queryKey: [QUERY_KEY.adm.getProducts], queryFn: getProducts, initialData: { products: [], categories: [] } })
    const { data: banks } = useQuery({ queryKey: [QUERY_KEY.adm.getBanks], queryFn: getBanks, initialData: { banks: [] } })
    const { data: suppliers } = useQuery({ queryKey: [QUERY_KEY.adm.getSuppliers], queryFn: getSuppliers })

    const { mutateAsync: createPurchaseFn } = useMutation({ mutationFn: createPurchase })

    const form = useForm<CartSchema>({ resolver: zodResolver(cartSchema), defaultValues: { products: data.products } })
    const products = useFieldArray({ control: form.control, name: 'products' })

    const options = data?.products.map(({ id, name, description, price }) => ({
        value: `${id}`, label: `${name} - ${description} - ${formatToBRL(price)}`
    }))

    const handleSelectProducts = (values: string[]) => {
        const selectedProducts = data?.products.filter((p) => values.includes(`${p.id}`)) || []

        const newProducts = selectedProducts.map(({ id, name, pictureUrl, price }) => ({
            id, name, price, pictureUrl, quantity: 1
        }))

        products.replace(newProducts)
    }

    useEffect(() => {
        console.log(form.formState.errors)
    }, [form.formState])

    const submit = (data: CartSchema) => {
        const total = data.products.reduce((acc, { price, quantity }) => {
            return acc + (price * quantity)
        }, 0)

        const promise = createPurchaseFn({ ...data, payment: { ...data.payment, total } }).then(() => {
            push(`/adm/stock`)
        })

        toast.promise(promise, { loading: 'Carregando compra...', success: 'Compra efetuada com sucesso!' })
    }

    const total = form.watch('products').reduce((acc, { price, quantity }) => {
        return acc + (price * quantity)
    }, 0)

    return (
        <div className="flex flex-col gap-y-3 p-6">
            <MultiSelect options={options} onValueChange={handleSelectProducts} />

            {form.watch('products').map(({ pictureUrl, price, quantity, ...product }, index) => (
                <Card key={index}>
                    <CardHeader>
                        <CardTitle>{product.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex justify-between">
                        <Image src={pictureUrl} alt="" width={100} height={100} />
                        <div>
                            <span className="flex items-center">
                                {quantity} x
                                <Input type="number" value={price} className="text-base w-auto border-0 shadow-none mx-1" onChange={(e) => form.setValue(`products.${index}.price`, Number(e.target.value))} />
                                {(quantity * price).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                            </span>
                        </div>
                        <div>
                            <Button
                                size="icon"
                                variant="ghost"
                                className=""
                                onClick={() => form.setValue(`products.${index}.quantity`, form.watch(`products.${index}.quantity`) + 1)}
                            >
                                <Plus />
                            </Button>
                            <span>{quantity}</span>
                            <Button
                                disabled={form.watch(`products.${index}.quantity`) <= 0}
                                size="icon"
                                variant="ghost"
                                className=""
                                onClick={() => form.setValue(`products.${index}.quantity`, form.watch(`products.${index}.quantity`) - 1)}
                            >
                                <Minus />
                            </Button>
                        </div>

                    </CardContent>
                </Card>
            ))}
            <p>
                <span>Total: </span>
                {form.watch('products').reduce((acc, product) => {
                    return acc + product.price * product.quantity
                }, 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(submit)}>
                    <FormField
                        control={form.control}
                        name="supplierId"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Fornecedor</FormLabel>
                                <Select defaultValue={`${field.value}`} onValueChange={field.onChange}>
                                    <FormControl>
                                        <SelectTrigger >
                                            <SelectValue placeholder="Selecione o fornecedor" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {suppliers?.suppliers.map(({ id, name }) => (
                                            <SelectItem key={id} value={`${id}`}>{name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="payment.bankId"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Banco</FormLabel>
                                <Select defaultValue={`${field.value}`} onValueChange={field.onChange}>
                                    <FormControl>
                                        <SelectTrigger >
                                            <SelectValue placeholder="Selecione o fornecedor" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {banks?.banks.map(({ id, name }) => (
                                            <SelectItem key={id} value={`${id}`}>{name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="payment.method"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Escolha a forma de pagamento</FormLabel>
                                <Select defaultValue={`${field.value}`} onValueChange={field.onChange}>
                                    <FormControl>
                                        <SelectTrigger >
                                            <SelectValue placeholder="Selecione o fornecedor" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value='INTEGRAL'>Integral</SelectItem>
                                        <SelectItem value='INSTALLMENT'>Parcelado</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    {form.watch('payment.method') === 'INSTALLMENT' &&
                        <>
                            <FormField
                                control={form.control}
                                name="payment.installments.count"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Escolha a forma de pagamento</FormLabel>
                                        <Select defaultValue={`${field.value}`} onValueChange={field.onChange}>
                                            <FormControl>
                                                <SelectTrigger >
                                                    <SelectValue placeholder="Selecione o fornecedor" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {Array.from({ length: 12 }, (_, index) => index + 1).map((value) => (
                                                    <SelectItem key={value} value={String(value)}>
                                                        {value} x {total / value} = {total}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </>
                    }
                    <Button type="submit">Fatorar pedido</Button>
                </form>
            </Form>

        </div>
    )
}

export { ViewCart }