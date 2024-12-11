'use client'

import { zodResolver } from "@hookform/resolvers/zod"
import { Control, useFieldArray, useForm, UseFormReturn } from "react-hook-form"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { z } from "zod"
import { Input } from "../ui/input"
import { Button } from "../ui/button"
import { useMutation } from "@tanstack/react-query"
import { ChangeEvent, useEffect, useState } from "react"
import { uploadFile } from "@/functions/global"
import { CalendarIcon, FileIcon, Trash, Trash2 } from "lucide-react"
import { Card, CardContent, CardFooter, CardHeader } from "../ui/card"
import { Label } from "../ui/label"
import { Separator } from "../ui/separator"
import { Textarea } from "../ui/textarea"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { cn } from "@/lib/utils"
import { format } from "date-fns"
import { Calendar } from "../ui/calendar"
import { ptBR } from "date-fns/locale"
import { ViewProducts } from "../products/view.products"
import { Switch } from "../ui/switch"
import { Location } from "../global/locations"
import { toast } from "sonner"
import { upsertService } from "@/functions/services"
import { InputCalendar } from "../global/calendar"

const upsertServiceSchema = z.object({
    name: z.string().min(3),
    description: z.string().min(3),
    services: z.array(z.object({
        name: z.string().min(3),
        description: z.string().optional(),
        materials: z.array(z.string().cuid2()).optional(),
        files: z.array(z.object({
            pathUrl: z.string().url(),
            size: z.string().min(3),
            contentType: z.string().min(3)
        })).optional(),
        local: z.array(z.coerce.string()).optional(),
        schedule: z.object({
            startDate: z.date(),
            endDate: z.date(),
            reminder: z.boolean().default(false),
            notes: z.string().optional(),
            recurrencePattern: z.array(z.number()).length(7).optional()
        })
    })),
    status: z.enum(['pending', 'in-progress', 'completed']).default('pending')
})

type UpsertServiceSchema = z.infer<typeof upsertServiceSchema>

const DEFAULT: UpsertServiceSchema = {
    name: 'Debug',
    description: 'Um pequeno teste para validar',
    status: 'in-progress',
    services: [{
        name: 'Serviço 01',
        schedule: {
            endDate: new Date(),
            startDate: new Date(),
            reminder: true,
        },
    }]
}

const UpsertService = () => {

    const [showLocation, setShowLocation] = useState(false)
    const form = useForm<UpsertServiceSchema>({ resolver: zodResolver(upsertServiceSchema), defaultValues: DEFAULT })
    const { mutateAsync: upsertServiceFn } = useMutation({ mutationFn: upsertService })
    const services = useFieldArray({ name: 'services', control: form.control })

    const submit = async (data: UpsertServiceSchema) => {
        console.log(data)
        upsertServiceFn(data)
    }

    useEffect(() => {
        const errors = form.formState.errors
        const msg = JSON.stringify(errors)

        toast.error(msg)

    }, [form.formState.errors])

    return (
        <main className="flex flex-col gap-6">
            <Form {...form}>
                <Button onClick={form.handleSubmit(submit)}>Salvar</Button>
                <FormField
                    name="name"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nome</FormLabel>
                            <FormDescription>Dê um nome para o serviço</FormDescription>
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
                        <FormItem>
                            <FormLabel>Descrição</FormLabel>
                            <FormDescription>Descreva o serviço</FormDescription>
                            <FormControl>
                                <Input {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                {services.fields.map((service, index) => (
                    <Card key={service.id} className="p-12">
                        <CardContent>
                            <FormField
                                name={`services.${index}.name`}
                                control={form.control}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nome</FormLabel>
                                        <FormDescription>Do que se trata o serviço?</FormDescription>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <div className="w-full py-3 flex flex-wrap gap-x-3">

                                <FormField
                                    name={`services.${index}.schedule.startDate`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col pt-3 max-w-sm">
                                            <FormLabel>Data de inicio</FormLabel>
                                            <FormControl>
                                                <InputCalendar onChange={field.onChange} value={field.value} />
                                            </FormControl>
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    name={`services.${index}.schedule.endDate`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col pt-3">
                                            <FormLabel>Data de fim</FormLabel>
                                            <FormControl>
                                                <InputCalendar onChange={field.onChange} value={field.value} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    name={`services.${index}.schedule.reminder`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem className="flex flex-col pt-3">
                                            <FormLabel>Lembrar data?</FormLabel>
                                            <FormControl>
                                                <Switch checked={field.value} onCheckedChange={field.onChange} ref={field.ref} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                            </div>

                            <FormField
                                control={form.control}
                                name={`services.${index}.materials`}
                                render={() => (
                                    <FormItem>
                                        <ViewProducts
                                            variant="all"
                                            onSelect={(products) => {
                                                const selected = products.map(({ _id }) => _id)
                                                form.setValue(`services.${index}.materials`, selected)
                                            }}
                                            className="p-10"
                                        />
                                    </FormItem>

                                )}
                            />

                            <FilesFieldArray control={form.control} form={form} index={index} />

                            <div className="flex flex-row items-center justify-between rounded-lg border p-4 space-y-2">
                                <div className="space-y-0.5">
                                    <p className="text-base">Localização</p>
                                    <p className="text-[0.8rem] text-muted-foreground">
                                        Deseja adicionar a localização?
                                    </p>
                                </div>
                                <Switch
                                    checked={showLocation}
                                    onCheckedChange={setShowLocation}
                                />
                            </div>


                            {showLocation &&
                                <div className="flex pt-2">
                                    <FormField
                                        control={form.control}
                                        name={`services.${index}.local`}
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

                            <FormField
                                name={`services.${index}.description`}
                                control={form.control}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormDescription>Se quiser descreva melhor o serviço em questão</FormDescription>
                                        <FormControl>
                                            <Textarea {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                        <CardFooter>
                            <Button onClick={() => services.remove(index)}><Trash /></Button>
                        </CardFooter>
                    </Card>
                ))}

                <Button
                    className="w-full"
                    onClick={() => services.append({ name: '', files: [{ size: '', contentType: '', pathUrl: '' }], materials: [''], schedule: { startDate: new Date(), endDate: new Date(), reminder: false } })}
                >
                    +
                </Button>

            </Form>
        </main>
    )
}

const LocationSelect = ({ control, form, index }: { control: Control<UpsertServiceSchema>, form: UseFormReturn<UpsertServiceSchema>, index: number }) => {

    return (
        <>

        </>
    )
}

const MaterialsFieldArray = ({ control, form, index }: { control: Control<UpsertServiceSchema>, form: UseFormReturn<UpsertServiceSchema>, index: number }) => {

    return (
        <>

        </>
    )
}

const FilesFieldArray = ({ control, form, index }: { control: Control<UpsertServiceSchema>, form: UseFormReturn<UpsertServiceSchema>, index: number }) => {

    const files = useFieldArray({ control: control, name: `services.${index}.files` })

    const { mutateAsync: uploadFileFn } = useMutation({ mutationFn: uploadFile })

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>, fileIndex: number) => {
        if (!event.target.files?.[0]) {
            return
        }
        const formData = new FormData()
        formData.append("file", event.target.files[0])
        uploadFileFn(formData).then(({ pathUrl, size, contentType }) => {
            form.setValue(`services.${index}.files.${fileIndex}.pathUrl`, pathUrl)
            form.setValue(`services.${index}.files.${fileIndex}.size`, size)
            form.setValue(`services.${index}.files.${fileIndex}.contentType`, contentType)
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
            <Card className="min-w-[300px] flex-1 flex items-center justify-center">
                <Button variant="ghost" onClick={() => files.append({ pathUrl: '', size: '', contentType: '' })}>
                    + Adicionar Arquivo
                </Button>
            </Card>
        </main>
    )
}

export { UpsertService }