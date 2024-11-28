import { ReactNode, useEffect, useState } from "react"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createOneProperty } from "@/functions/properties"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/providers/auth"
import { zodResolver } from "@hookform/resolvers/zod"
import { ControllerProps, useFieldArray, useForm, UseFormReturn } from "react-hook-form"
import { z } from "zod"
import { toast } from "sonner"
import { Switch } from "../ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { Plus, Trash } from "lucide-react"
import { randomLocation } from "@/functions/global"

const createOnePropertySchema = z.object({
    name: z.string().min(1),
    manager: z.string().min(1),
    isAdvanced: z.boolean().default(false),
    sites: z.array(z.object({
        type: z.enum(['analog', 'digital']),
        frequency: z.object({
            tx: z.coerce.number({ invalid_type_error: 'O valor de tx precisa ser um numero' }).min(0),
            rx: z.coerce.number({ invalid_type_error: 'O valor de rx precisa ser um numero' }).min(0)
        }).nullish(),
        system: z.object({
            analog: z.object({
                type: z.enum(['CSQ', 'TPL', 'DPL']),
                encoder: z.coerce.number().optional(),
                decoder: z.coerce.number().optional(),
                invert: z.boolean().nullish(),
            }).optional(),
            digital: z.object({
                colorCode: z.coerce.number().min(0).max(15),
                slot: z.coerce.number().min(0).max(2)
            }).optional()
        }).nullish()
    })).nullish()
})

type CreateOnePropertySchema = z.infer<typeof createOnePropertySchema>

const InsertOneProperty = ({ children, onSave }: { children: ReactNode, onSave?: () => void }) => {

    const [show, setShow] = useState(false)
    const queryClient = useQueryClient()
    const { mutateAsync: createOnePropertyFn } = useMutation({ mutationFn: createOneProperty })
    const form = useForm<CreateOnePropertySchema>({ resolver: zodResolver(createOnePropertySchema), defaultValues: { name: "", manager: "" } })

    const submit = async (data: CreateOnePropertySchema) => {
        const process = createOnePropertyFn(data).then(() => {
            queryClient.invalidateQueries({ queryKey: ['find-many-properties'] })
            onSave?.()
            setShow(false)
        })
        toast.promise(process, {
            loading: 'Carregando arquivos...',
            success: 'Propriedade salva'
        })
    }

    return (
        <Dialog open={show} onOpenChange={setShow}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Nova propriedade</DialogTitle>
                    <DialogDescription>Preencha as informações para cadastro</DialogDescription>
                </DialogHeader>
                <Form {...form}>

                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Nome</FormLabel>
                                <FormDescription>Informe o nome da propriedade</FormDescription>
                                <FormControl>
                                    <Input placeholder="Fazenda tal" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="manager"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Gerente</FormLabel>
                                <FormDescription>Informe o responsável pelo sistema de radio</FormDescription>
                                <FormControl>
                                    <Input placeholder="Fulano de tal" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="isAdvanced"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="space-y-0.5">
                                    <FormLabel className="text-base">Adicionar sites?</FormLabel>
                                    <FormDescription>
                                        Deseja adicionar os sites da propriedade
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

                    {form.watch('isAdvanced') && <InsertOneOrManySites form={form} />}

                </Form>
                <DialogFooter>
                    <Button className="bg-fieldlink-secondary" onClick={() => alert("TESTE")} >Cancelar</Button>
                    <Button className="bg-fieldlink" onClick={form.handleSubmit(submit)}>Salvar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}


const InsertOneOrManySites = ({ form }: { form: UseFormReturn<CreateOnePropertySchema> }) => {

    const { fields: sites, append, remove } = useFieldArray({ control: form.control, name: 'sites', keyName: 'id' })

    return (
        <>
            {sites.map((site, index) => (
                <div className="flex flex-col gap-y-3 rounded-lg border p-4" key={site.id}>
                    <div className="flex gap-x-3">
                        <FormField
                            control={form.control}
                            name={`sites.${index}.frequency.rx`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input placeholder="RX" {...field} />
                                    </FormControl>
                                    <FormMessage className="text-[0.5rem] truncate max-w-full" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`sites.${index}.frequency.tx`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input placeholder="TX" {...field} />
                                    </FormControl>
                                    <FormMessage className="text-[0.5rem]" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`sites.${index}.type`}
                            render={({ field }) => (
                                <FormItem>
                                    <Select
                                        defaultValue={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecione..." />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="analog">Analógico</SelectItem>
                                            <SelectItem value="digital">Digital</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage className="text-[0.5rem]" />
                                </FormItem>
                            )}
                        />
                    </div>
                    {form.watch(`sites.${index}.type`) === 'digital' &&
                        <div className="flex gap-x-3">
                            <FormField
                                control={form.control}
                                name={`sites.${index}.system.digital.slot`}
                                render={({ field }) => (
                                    <FormItem>
                                        <Select
                                            defaultValue={field.value?.toString()}
                                            onValueChange={field.onChange}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Slot" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {Array.from({ length: 2 }).map((_, index) => <SelectItem value={index.toString()}>{index}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage className="text-[0.5rem]" />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`sites.${index}.system.digital.colorCode`}
                                render={({ field }) => (
                                    <FormItem className="w-full">
                                        <Select
                                            defaultValue={field.value?.toString()}
                                            onValueChange={field.onChange}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Cor" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {Array.from({ length: 16 }).map((_, index) => <SelectItem value={index.toString()}>{index}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage className="text-[0.5rem]" />
                                    </FormItem>
                                )}
                            />
                        </div>
                    }
                    {form.watch(`sites.${index}.type`) === 'analog' &&
                        <div className="flex gap-x-3">
                            <FormField
                                control={form.control}
                                name={`sites.${index}.system.analog.type`}
                                render={({ field }) => (
                                    <FormItem className="w-full">
                                        <Select
                                            defaultValue={field.value}
                                            onValueChange={field.onChange}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Silenciador" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="CSQ">CSQ</SelectItem>
                                                <SelectItem value="TPL">TPL</SelectItem>
                                                <SelectItem value="DPL">DPL</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage className="text-[0.5rem]" />
                                    </FormItem>
                                )}
                            />
                            {form.watch(`sites.${index}.system.analog.type`) !== 'CSQ' &&
                                <>
                                    <FormField
                                        control={form.control}
                                        name={`sites.${index}.system.analog.encoder`}

                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <Input placeholder="Enc" {...field} />
                                                </FormControl>
                                                <FormMessage className="text-[0.5rem]" />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name={`sites.${index}.system.analog.decoder`}
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormControl>
                                                    <Input placeholder="Dec" {...field} />
                                                </FormControl>
                                                <FormMessage className="text-[0.5rem]" />
                                            </FormItem>
                                        )}
                                    />
                                </>}

                        </div>
                    }
                    <Button variant="destructive" onClick={() => remove(index)}><Trash /></Button>
                </div >
            ))}

            <Button onClick={() => append({ type: 'analog' })}><Plus /></Button>

        </>
    )
}

export { InsertOneProperty }