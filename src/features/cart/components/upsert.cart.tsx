'use client'

import { useQuery, useSuspenseQuery } from "@tanstack/react-query"
import { getCartById } from "../services/crud"
import { KEYS } from "@/core/keys"
import { useFieldArray, useForm } from "react-hook-form"
import { upsertCartSchema, UpsertCartSchema } from "../schema/schema.cart"
import { zodResolver } from "@hookform/resolvers/zod"
import debounce from "lodash.debounce"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { ViewProducts } from "@/features/product/components/view.products"
import { useCallback, useEffect } from "react"
import { CalendarIcon } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ptBR } from "date-fns/locale"
import { getSuppliers } from "@/features/supplier/service/crud"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export const UpsertCart = ({ cart }: { cart: Pick<Cart, 'id'> }) => {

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

    const form = useForm<UpsertCartSchema>({
        resolver: zodResolver(upsertCartSchema),
        defaultValues: {
            id: data?.id,
            supplierId: data?.supplierId,
            total: data?.total,
            createdAt: data?.createdAt,
            productsOnCart: data?.productsOnCart
        }
    })


    const productsOnCart = useFieldArray({
        control: form.control,
        name: 'productsOnCart',
        keyName: 'key'
    })

    const submit = (data: UpsertCartSchema) => {
        console.log("💾 Salvando (debounced)", data)
    }

    const debouncedSave = useCallback(
        debounce((data: UpsertCartSchema) => {
            submit(data)
        }, 1000),
        []
    )

    useEffect(() => {
        console.log(form.formState.errors)
    }, [form.formState])

    return (
        <Form {...form}>

            <FormField
                name="total"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Total</FormLabel>
                        <FormControl>
                            <Input
                                {...field}
                                onBlur={() => form.handleSubmit(debouncedSave)()}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                name="supplierId"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <Select>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Fornecedor" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {suppliers?.map((supplier)=>(
                                    <></>
                                    // <SelectItem key={supplier.id}></SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </FormItem>
                )}
            />
            <FormField
                name="createdAt"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Date</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                                <FormControl>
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
                                                <span>Selecione uma data</span>
                                            )}
                                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                        </Button>
                                    </FormControl>

                                </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={(date) => {
                                        field.onChange(date)
                                        form.handleSubmit(debouncedSave)()
                                    }}
                                    captionLayout="dropdown"
                                />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="productsOnCart"
                control={form.control}
                render={() => (
                    <FormItem>
                        <FormControl>
                            <ViewProducts
                                products={[]}
                                onSelect={(products) => {
                                    productsOnCart.replace(products.map((p) => ({
                                        productId: p.id,
                                        price: p.order?.price ?? 0,
                                        quantity: p.order?.quantity ?? 0,
                                        cartId: 0
                                    })))

                                    const total = products.reduce((acc, product) => {
                                        return acc + (product.order?.price ?? 1) * (product.order?.quantity ?? 0)
                                    }, 0)

                                    form.setValue('total', total, {
                                        shouldDirty: true,
                                        shouldValidate: true
                                    })

                                    form.handleSubmit(submit)()
                                }}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </Form>
    )
}
