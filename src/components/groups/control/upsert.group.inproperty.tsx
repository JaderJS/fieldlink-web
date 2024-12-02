'use client'
import { useMutation } from "@tanstack/react-query"
import { Button } from "../../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../ui/dialog"
import { useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../../ui/form"
import { ReactNode, useState } from "react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createOneGroup } from "@/functions/groups"
import { toast } from "sonner"
import { Property } from "@/functions/properties"

const upsertOneGroupSchema = z.object({
    id: z.coerce.number().min(0),
    name: z.string().min(3),
    description: z.string().optional(),
    type: z.enum(['group', 'private', 'all']),
    property_id: z.string().cuid2()
})
export type UpsertOneGroupSchema = z.infer<typeof upsertOneGroupSchema>

const DEFAULT: UpsertOneGroupSchema = {
    id: 0,
    name: "",
    type: 'group',
    property_id: ''
}

const UpsertOneGroup = ({ children, property }: { children: ReactNode, property: Property }) => {
    const { mutateAsync: createOneGroupFn } = useMutation({ mutationFn: createOneGroup })
    const [open, setOpen] = useState(false)
    const form = useForm<UpsertOneGroupSchema>({ resolver: zodResolver(upsertOneGroupSchema), defaultValues: { ...DEFAULT, property_id: property._id } })
    const submit = (data: UpsertOneGroupSchema) => {
        console.log(data)
        const subscribe = createOneGroupFn(data).then(() => {
            setOpen(false)
        })
        toast.promise(subscribe, { loading: 'Registrando grupo', success: 'Grupo registrado' })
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
                        <FormUpsertOneGroup form={form} />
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

const FormUpsertOneGroup = ({ form }: { form: UseFormReturn<UpsertOneGroupSchema> }) => {
    return (
        <>
            <FormField
                name="name"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Nome</FormLabel>
                        <FormDescription>Um nome para indicar o canal</FormDescription>
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="id"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>ID</FormLabel>
                        <FormDescription>Um id único para pertencer a esse canal</FormDescription>
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="type"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Tipo</FormLabel>
                        <FormDescription>Informe se o canal é do tipo geral, todos ou privado</FormDescription>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="selecione o tipo do grupo..." />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {upsertOneGroupSchema.shape.type._def.values.map((item) => (
                                    <SelectItem key={item} value={item}>{item}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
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
                        <FormDescription>Se desejar pode elucidar melhor o que o canal faz</FormDescription>
                        <FormControl>
                            <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />

        </>
    )
}

export { UpsertOneGroup }