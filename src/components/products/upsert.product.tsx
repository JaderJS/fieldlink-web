'use client'
import { QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { ReactNode, useState } from "react"
import { Input } from "../ui/input"
import { Textarea } from "../ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { MultiSelect } from "../ui/multi-select"
import { getProducts, Product, upsertProduct } from "@/functions/products"
import { PreviewAndImageUploader } from "../global/preview.uploader.image"
import { Switch } from "../ui/switch"
import { toast } from "sonner"
import { QUERY_KEY } from "@/core/keys"

const upsertProductSchema = z.object({
    _id: z.string().optional(),
    __v: z.coerce.number().optional(),
    name: z.string(),
    description: z.string(),
    quantity: z.coerce.number(),
    price: z.coerce.number(),
    tags: z.array(z.string()),
    thumbUrl: z.string().url(),
    unit: z.enum(['cm', 'm', 'kg', 'g', 'l', 'ml', 'unit']),
    minStock: z.coerce.number().default(0),
    additionalImages: z.array(z.string()).optional(),

})

type UpsertProductSchema = z.infer<typeof upsertProductSchema>


const UpsertProduct = ({ children, product }: { children: ReactNode, product?: Product }) => {
    const [open, setOpen] = useState(false)
    const { mutateAsync: upsertProductFn } = useMutation({ mutationFn: upsertProduct })
    const form = useForm<UpsertProductSchema>({
        resolver: zodResolver(upsertProductSchema),
        defaultValues: {
            _id: product?._id,
            name: product?.name,
            description: product?.description,
            price: product?.price,
            quantity: product?.quantity,
            unit: product?.unit as any,
            tags: product?.tags,
            thumbUrl: product?.thumbUrl,
            minStock: product?.minStock,
        }
    })

    const submit = (data: UpsertProductSchema) => {

        const subscribe = upsertProductFn(data).then((resp) => {
            setOpen(false)
        })

        toast.promise(subscribe, {
            loading: 'Carregando...',
            success: 'Alterações salvas com sucesso!'
        })
    }


    return (
        <>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    {children}
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle></DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                        <FormUpsertProduct form={form} />
                    </Form>
                    <DialogFooter>
                        <Button className="bg-fieldlink-secondary hover:bg-fieldlink-secondary/80" onClick={() => setOpen(false)}>Cancelar</Button>
                        <Button className="bg-fieldlink hover:bg-fieldlink/80" onClick={form.handleSubmit(submit)}>Salvar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}

const FormUpsertProduct = ({ form }: { form: UseFormReturn<UpsertProductSchema> }) => {

    const queryClient = useQueryClient()
    const data = queryClient.getQueryData<any>([QUERY_KEY.getProducts])

    return (
        <>
            <FormField
                name='thumbUrl'
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <PreviewAndImageUploader src={field.value} onUpdate={(pathUrl) => form.setValue(`thumbUrl`, pathUrl)} />
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="name"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormDescription>Qual o nome do produto?</FormDescription>
                        <FormControl>
                            <Input {...field} placeholder="Nome" />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                name="price"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormDescription>Qual o valor do item?</FormDescription>
                        <FormControl>
                            <Input {...field} placeholder="Valor R$" />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <div className="flex gap-x-2">
                <FormField
                    name="quantity"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="w-full">
                            <FormDescription>Qual a quantidade disponível desse item?</FormDescription>
                            <FormControl>
                                <Input {...field} placeholder="Quantidade" />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    name="unit"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="w-full text-muted-foreground">
                            <FormDescription>Qual a unidade que melhor descreve esse item?</FormDescription>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="kg, l, unit..." />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {upsertProductSchema.shape.unit._def.values.map((item) => (
                                        <SelectItem className="text-muted-foreground" key={item} value={item}>{item}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <FormField
                name="tags"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormDescription>Qual a quantidade disponível desse item?</FormDescription>
                        <FormControl>
                            <MultiSelect
                                options={data.tags.map((item: any, index: number) => ({ label: item, value: item }))}
                                defaultValue={field.value}
                                onValueChange={(value) => form.setValue(`tags`, value)}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            {/* <Switch checked={field.value} onCheckedChange={field.onChange} /> */}

            <FormField
                name="minStock"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormDescription>Qual a quantidade disponível desse item?</FormDescription>
                        <FormControl>
                            <Input {...field} placeholder="Quantidade" />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

            <FormField
                name="description"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormDescription>Insira uma descrição do produto</FormDescription>
                        <FormControl>
                            <Textarea {...field} placeholder="Descrição" />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

        </>
    )
}


export { UpsertProduct }