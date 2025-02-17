'use client'

import { zodResolver } from "@hookform/resolvers/zod"
import { Control, useFieldArray, UseFieldArrayReturn, useForm, UseFormReturn, useWatch } from "react-hook-form"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { useMutation, useQueries, useQuery, useQueryClient, useSuspenseQuery } from "@tanstack/react-query"
import { ChangeEvent, useEffect, useMemo, useState } from "react"
import { uploadFile } from "@/functions/global"
import { CalendarIcon, ChevronsDownUp, FileIcon, ToggleLeft, Trash, Trash2 } from "lucide-react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card"
import { Location } from "../global/locations"
import { toast } from "sonner"
import { Service, upsertService } from "@/functions/services"
import { InputCalendar } from "../global/calendar"
import { DEFAULT, DEFAULT_SERVICE, DEFAULT_TRANSACTION, upsertServiceSchema, UpsertServiceSchema } from "./functions"
import { findProducts, getProducts, updateProduct } from "@/functions/productsv2"
import { Editor } from "../editor/editor"
import { renderToStaticMarkup } from 'react-dom/server'
import { QUERY_KEY } from "@/core/keys"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select"
import { useRouter } from "next/navigation"
import { formatToBRL } from "../utils"
import { withMask } from "use-mask-input"
import { getClients } from "@/functions/clients"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../ui/table"
import { getAllPeriods } from "@/functions/period"
import { InputFocusMoney } from "../global/Input.focus.money"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
import { getBanks } from "@/functions/banks"
import { DEFAULT_OTHER_VALUES } from "../sell/functions"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs"
import { Product, ViewProductsWithOutQuery } from "../products/view.products"
// import { Product, ViewProductsOrderWithOutQuery } from "../products/view.products.order2"

const DEFAULT_CONTENT = renderToStaticMarkup(<span className="text-muted-foreground">Caso queira descrever melhor, insira sua descrição aqui...</span>)

interface UpsertServiceProps {
    service?: Service
}

const UpsertService = ({ service }: UpsertServiceProps) => {

    const { push } = useRouter()
    const queryClient = useQueryClient()

    const form = useForm<UpsertServiceSchema>({
        resolver: zodResolver(upsertServiceSchema),
        mode: 'onChange',
        defaultValues: !!service ? {
            id: service.id,
            name: service.name,
            content: service.content,
            clientId: service.client.id,
            status: service.status,
            total: service.transactions?.reduce((acc, { value }) => acc + value, 0) ?? 0,
            scheduler: {
                startTime: new Date(service.startTime),
                endTime: new Date(service.endTime)
            },
            payment: {
                bankId: service.transactions?.[0].bankId,
                method: service.transactions?.length === 1 ? "INTEGRAL" : "INSTALLMENTS",
                transactions: service.transactions?.map(({ id, value, fromAt, periodId }) => ({
                    id, periodId, fromAt, value
                }))
            },
            works: service.works.map((work) => ({
                id: work.id,
                title: work.title,
                content: work.content,
                products: work.productsOnWork.map((p) => ({
                    id: p.productId,
                    quantity: p.quantity,
                    price: p.price,
                })),
                otherValues: work.otherValues?.map(({ id, name, price }) => ({ id, name, price })),
                schedule: {
                    startDate: new Date(work.startTime),
                    endDate: new Date(work.endTime)
                }
            }))
        } : DEFAULT,
    })

    const { mutateAsync: upsertServiceFn } = useMutation({
        mutationFn: upsertService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getServices] })
            push(`/adm/service`)
        }
    })

    const submit = async (data: UpsertServiceSchema) => {
        console.log(data)
        const promise = upsertServiceFn(data)
        toast.promise(promise, { loading: 'Processando serviço...', success: 'Serviço registrado!' })
    }

    const transactions = useWatch({ control: form.control, name: "payment.transactions" })
    const works = useWatch({ control: form.control, name: "works" })

    const total = useMemo(() => {
        const totalWorks = works?.reduce((sum, work) => {
            const totalProducts = work.products?.reduce((acc, p) => acc + (p.quantity * p.price), 0) || 0
            const totalOtherValues = work.otherValues?.reduce((acc, v) => acc + v.price, 0) || 0
            return sum + totalProducts + totalOtherValues
        }, 0) || 0

        return totalWorks
    }, [transactions, works])

    form.setValue('total', total)

    return (
        <main className="flex flex-col gap-6">
            <Form {...form}>
                <DetailsFormService form={form} />

                <FormUpsertService form={form} />
                <Button className="bg-fieldlink" variant="confirm" onClick={form.handleSubmit(submit)}>Salvar</Button>
            </Form>
        </main>
    )
}

const DetailsFormService = ({ form }: { form: UseFormReturn<UpsertServiceSchema> }) => {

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

const FormPaymentService = ({ form }: { form: UseFormReturn<UpsertServiceSchema> }) => {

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

    const total = Math.round((
        form.watch('works')
            .reduce((acc, { products, otherValues }) => {
                const totalProducts = Number(products?.reduce((acc, { quantity, price }) => acc + (quantity * price), 0) ?? 0)
                const totalOtherValues = Number(otherValues?.reduce((acc, { price }) => acc + price, 0) ?? 0)
                return acc + (totalProducts + totalOtherValues)
            }, 0)
    ) * 100) / 100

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

const FormStatusService = ({ form }: { form: UseFormReturn<UpsertServiceSchema> }) => {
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

const FormUpsertService = ({ form }: { form: UseFormReturn<UpsertServiceSchema> }) => {

    const { data: clients } = useQuery({
        queryKey: [QUERY_KEY.adm.getClients],
        queryFn: getClients,
        select: data => data.clients
    })

    const works = useFieldArray({ name: 'works', control: form.control })

    return (
        <>
            <div className="flex gap-x-6">

                <FormField
                    name="clientId"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Cliente</FormLabel>
                            <Select
                                defaultValue={field.value === 0 ? undefined : String(field.value)}
                                onValueChange={(value) => field.onChange(`${value}`)}
                            >
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Selecione o cliente..." />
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
                    name="name"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="w-full">
                            <FormLabel>Nome</FormLabel>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    name="scheduler.startTime"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Inicio</FormLabel>
                            <FormControl>
                                <InputCalendar value={field.value} onChange={(value) => field.onChange(new Date(value))} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    name="scheduler.endTime"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Fim</FormLabel>
                            <FormControl>
                                <InputCalendar value={field.value} onChange={(value) => field.onChange(new Date(value))} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <FormField
                name="content"
                control={form.control}
                render={({ field }) => (
                    <FormItem className="py-6 rounded-sm text-muted-foreground">
                        <FormControl>
                            <Editor content={field.value ?? DEFAULT_CONTENT} onChange={(value) => field.onChange(value)} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            {works.fields.map((work, index) => (
                <FormWorkFieldArray key={work.id} index={index} form={form} fields={works} />
            ))}
            <Button
                variant="secondary"
                className="w-full"
                onClick={() => works.append(DEFAULT_SERVICE)}
            >
                Adicionar novo trabalho?
            </Button>
        </>
    )
}

const FormWorkFieldArray = ({ index, form, fields }: { index: number, form: UseFormReturn<UpsertServiceSchema>, fields: UseFieldArrayReturn<UpsertServiceSchema> }) => {

    const [show, setShow] = useState(true)
    const [showLocation, setShowLocation] = useState(false)

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center">
                    <Button onClick={() => setShow((prev) => !prev)} size="icon" variant="ghost"><ChevronsDownUp /></Button>
                    <CardTitle>{form.watch(`works.${index}.title`)}</CardTitle>
                </div>
            </CardHeader>
            {show && <CardContent>



                <div className="w-full py-3 flex gap-x-3">
                    <FormField
                        name={`works.${index}.title`}
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="w-full">
                                <FormLabel>Nome</FormLabel>
                                <FormControl>
                                    <Input {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        name={`works.${index}.schedule.startDate`}
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex flex-col pt-3 max-w-sm">
                                <FormLabel>Data de inicio</FormLabel>
                                <FormControl>
                                    <InputCalendar value={field.value} onChange={(value) => field.onChange(new Date(value))} />
                                </FormControl>
                            </FormItem>
                        )}
                    />
                    <FormField
                        name={`works.${index}.schedule.endDate`}
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex flex-col pt-3">
                                <FormLabel>Data de fim</FormLabel>
                                <FormControl>
                                    <InputCalendar value={field.value} onChange={(value) => field.onChange(new Date(value))} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <MaterialFieldArray form={form} index={index} />

                <OtherValues form={form} index={index} />


                <FormField
                    name={`works.${index}.content`}
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="py-6 text-muted-foreground">
                            <FormControl>
                                <Editor content={field.value ?? DEFAULT_CONTENT} onChange={(value) => field.onChange(value)} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {showLocation &&
                    <div className="flex pt-2">
                        <FormField
                            control={form.control}
                            name={`works.${index}.local`}
                            render={({ field }) => (
                                <FormItem className=" space-x-2 flex w-full items-center">
                                    <FormControl>
                                        <Location onChange={console.log} />
                                    </FormControl>
                                </FormItem>
                            )}
                        />
                    </div>
                }

                <FilesFieldArray form={form} index={index} />

            </CardContent>}

            <CardFooter className="flex justify-between">
                <span
                    className="text-yellow-500 text-lg font-bold"
                >
                    Total parcial:
                    {formatToBRL(
                        Number(form.watch(`works.${index}.products`)?.reduce((acc, { quantity, price }) => acc + (quantity * price), 0)) +
                        Number(form.watch(`works.${index}.otherValues`)?.reduce((acc, { price }) => acc + price, 0))
                    )}
                </span>
                <Button
                    size="icon"
                    variant="destructive"
                    disabled={index === 0}
                    onClick={() => fields.remove(index)}
                >
                    <Trash />
                </Button>
            </CardFooter>
        </Card>
    )
}

const MaterialFieldArray = ({ index, form }: { index: number, form: UseFormReturn<UpsertServiceSchema> }) => {

    const { fields, append, replace } = useFieldArray({ name: `works.${index}.products`, control: form.control, keyName: 'cuid' })

    const { data, dataUpdatedAt } = useQuery({
        queryKey: [QUERY_KEY.adm.getProducts],
        queryFn: getProducts,
        select: data => data.products,
    })

    const products_: Product[] | undefined = data?.map(({ ...p }) => ({
        ...p,
        quantity: fields.find(({ id }) => id === p.id)?.quantity ?? 0,
        value: fields.find(({ id }) => id === p.id)?.price ?? p.price
    }))


    return (
        <>
            <FormField
                name={`works.${index}.products`}
                control={form.control}
                render={() => (
                    <FormItem className="py-3">
                        <FormControl>
                            {Array.isArray(products_) && products_.length > 0 && (
                                <ViewProductsWithOutQuery
                                    key={dataUpdatedAt}
                                    products={products_}
                                    onSelect={(p) => replace(p.map(({ id, quantity, value }) => ({ id, quantity, price: value })))}
                                />
                            )}
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </>
    )
}

const OtherValues = ({ index, form }: { index: number, form: UseFormReturn<UpsertServiceSchema> }) => {

    const { fields, append, remove } = useFieldArray({ name: `works.${index}.otherValues`, control: form.control, keyName: 'cuid' })

    return (
        <div className="flex flex-col gap-y-6 justify-center items-center">
            {fields.length !== 0 && <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Valor</TableHead>
                        <TableHead>Ação</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {fields.map(({ id }, index_) => (
                        <TableRow key={id}>
                            <TableCell>{index + 1}</TableCell>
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
                                                <InputFocusMoney value={field.value} onChange={(e) => field.onChange(Number(e.target.value))} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>
                            <TableCell>
                                <Button
                                    variant="destructive"
                                    size="icon"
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
                        <TableCell colSpan={2}>Total</TableCell>
                        <TableCell className="text-yellow-600 font-bold">{formatToBRL(0)}</TableCell>
                        <TableCell colSpan={1} />
                    </TableRow>
                </TableFooter>
            </Table>}
            <Button variant="link" onClick={() => append(DEFAULT_OTHER_VALUES)}>Adicionar novo valor</Button>
        </div>
    )
}

const FilesFieldArray = ({ form, index }: { form: UseFormReturn<UpsertServiceSchema>, index: number }) => {

    const files = useFieldArray({ control: form.control, name: `works.${index}.files` })

    const { mutateAsync: uploadFileFn } = useMutation({ mutationFn: uploadFile })

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>, fileIndex: number) => {
        if (!event.target.files?.[0]) {
            return
        }
        const formData = new FormData()
        formData.append("file", event.target.files[0])
        uploadFileFn(formData).then(({ pathUrl, size, contentType }) => {
            form.setValue(`works.${index}.files.${fileIndex}.pathUrl`, pathUrl)
            form.setValue(`works.${index}.files.${fileIndex}.size`, size)
            form.setValue(`works.${index}.files.${fileIndex}.contentType`, contentType)
        })
    }

    return (
        <main className="flex flex-wrap gap-4">

            {files.fields.map((file, fileIndex) => (
                <Card key={file.id} className="min-w-[300px] relative flex-1">
                    <CardContent className="p-6 space-y-4">
                        <div className="border-2 border-dashed border-gray-200 rounded-lg flex flex-col gap-1 p-6 items-center">
                            <FileIcon className="w-12 h-12" />
                            <span className="text-sm font-medium text-gray-500">Drag and drop a file or click to browse</span>
                            <span className="text-xs text-gray-500">PDF, image, video, or audio</span>
                        </div>
                        <div className="space-y-2 text-sm">
                            <Input type="file" onChange={(e) => handleFileChange(e, fileIndex)} />
                        </div>
                        <Button
                            size="icon"
                            variant="destructive"
                            className="absolute top-0 right-4"
                            onClick={() => files.remove(fileIndex)}
                        >
                            <Trash />
                        </Button>
                    </CardContent>
                </Card>
            ))}
            <Button className="w-full" variant="ghost" onClick={() => files.append({ pathUrl: '', size: '', contentType: '' })}>
                Adicionar arquivos?
            </Button>
        </main>
    )
}

export { UpsertService }