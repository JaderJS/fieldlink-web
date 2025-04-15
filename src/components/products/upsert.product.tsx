'use client'

import { Category, createCategory, getCategories, Products, ResponseGetProducts, upsertProduct } from "@/functions/productsv2"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useForm, UseFormReturn } from "react-hook-form"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { Textarea } from "../ui/textarea"
import { Button } from "../ui/button"
import { DEFAULT, upsertProductSchema, UpsertProductSchema } from "./functions"
import { PreviewAndImageUploader } from "../global/preview.uploader.image"
import { QUERY_KEY } from "@/core/keys"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import { SelectCreatable } from "../global/select.create"

const UpsertProduct = ({ product, onSubmit }: { product?: Products, onSubmit?: () => void }) => {

    const queryClient = useQueryClient()

    const { mutateAsync: upsertProductFn } = useMutation({
        mutationFn: upsertProduct,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getProducts] })
        }
    })

    const form = useForm<UpsertProductSchema>({
        resolver: zodResolver(upsertProductSchema),
        defaultValues: !!product ? { ...product, categoryId: product.category.id, sale: product.saleValue, price: product.costValue } : DEFAULT
    })

    const submit = (data: UpsertProductSchema) => {
        const promise = upsertProductFn(data)
        toast.promise(promise, { loading: 'Configurando produto...' })
        onSubmit?.()
    }

    return (
        <>
            <Form {...form}>
                <FormUpsertProduct form={form} />
                <Button className="w-full" onClick={form.handleSubmit(submit)}>
                    {!form.formState.isSubmitting && <span>Salvar</span>}
                    {form.formState.isSubmitting && <Loader2 className="animate-spin" />}
                </Button>
            </Form>
        </>
    )
}

const FormUpsertProduct = ({ form }: { form: UseFormReturn<UpsertProductSchema> }) => {

    const queryClient = useQueryClient()

    const { data: categories } = useQuery({
        queryKey: [QUERY_KEY.getProductCategories],
        queryFn: getCategories,
        initialData: { categories: [] }
    })
    const { mutateAsync: createCategoryFn } = useMutation({
        mutationFn: createCategory,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.getProductCategories] })
        }
    })

    const options = categories?.categories.map(({ id, name }) => ({ value: `${id}`, label: name }))

    return (
        <div className="flex flex-col gap-y-3">
            <PreviewAndImageUploader
                src={form.watch('pictureUrl')}
                onUpdate={(pathUrl) => { form.setValue('pictureUrl', pathUrl) }}
            />
            <FormField
                name="name"
                control={form.control}
                render={({ field }) => (
                    <FormItem className="space-y-0">
                        <FormLabel>Nome para o produto</FormLabel>
                        <FormDescription>Adicione aqui um nome, que seja a melhor descrição para o produto</FormDescription>
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="description"
                control={form.control}
                render={({ field }) => (
                    <FormItem className="space-y-0">
                        <FormLabel>Descrição</FormLabel>
                        <FormDescription>Caso deseja informe uma breve descrição sobre o produto</FormDescription>
                        <FormControl>
                            <Textarea rows={2} {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <div className="flex flex-wrap gap-x-3">
                <FormField
                    name="price"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="flex-1 min-w-[200px] w-full space-y-0">
                            <FormLabel>Custo</FormLabel>
                            <FormDescription>Informe o valor de custo do produto</FormDescription>
                            <FormControl>
                                <Input type="number" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    name="sale"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="flex-1 min-w-[200px] w-full space-y-0">
                            <FormLabel>Venda</FormLabel>
                            <FormDescription>Informe o valor de venda do produto</FormDescription>
                            <FormControl>
                                <Input type="number" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    name="unity"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="flex-1 min-w-[180px] w-full space-y-0">
                            <FormLabel>Unidade</FormLabel>
                            <FormDescription>Escolha a unidade que melhor descreve o produto</FormDescription>
                            <Select defaultValue={field.value} onValueChange={field.onChange}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione a unidade" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="UND">Unidade</SelectItem>
                                    <SelectItem value="L">litro</SelectItem>
                                    <SelectItem value="g">grama</SelectItem>
                                    <SelectItem value="m">metro</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <FormField
                control={form.control}
                name="categoryId"
                render={({ field }) => (
                    <FormItem className="space-y-0">
                        <FormLabel>Categoria</FormLabel>
                        <FormDescription>Selecione uma categoria</FormDescription>
                        <Select onValueChange={field.onChange} defaultValue={String(field.value)}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione a categoria" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {options?.map(({ value, label }) => (
                                    <SelectItem key={value} value={value}>
                                        {label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {/* <SelectCreatable
                            defaultValue={field.value === 0 ? undefined : [String(field.value)]}
                            options={options}
                            onValueChange={console.log}
                            onCreatable={(value) => createCategoryFn({ name: value })}
                        />*/}
                        <FormMessage />
                    </FormItem>
                )}
            />
        </div>
    )
}

export { UpsertProduct }