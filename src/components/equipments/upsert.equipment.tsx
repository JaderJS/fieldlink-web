'use client'
import { useMutation } from "@tanstack/react-query"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { PreviewAndImageUploader } from "../global/preview.uploader.image"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { createOneEquipment } from "@/functions/equipment"
import { ReactNode, useState } from "react"
import { toast } from "sonner"

const upsertOneEquipmentSchema = z.object({
    model: z.string().min(3),
    profileUrl: z.string({ message: 'Insira uma imagem do equipamento' }).url(),
    manufacturer: z.string().min(3),
    type: z.enum(['mobile', 'portable', 'repeater'])
})
export type UpsertOneEquipmentSchema = z.infer<typeof upsertOneEquipmentSchema>

const DEFAULT: UpsertOneEquipmentSchema = {
    model: "",
    profileUrl: "",
    manufacturer: "",
    type: 'mobile'
}

const UpsertOneEquipment = ({ children }: { children: ReactNode }) => {
    const { mutateAsync: createOneEquipmentFn } = useMutation({ mutationFn: createOneEquipment })
    const form = useForm<UpsertOneEquipmentSchema>({ resolver: zodResolver(upsertOneEquipmentSchema), defaultValues: DEFAULT })
    const [open, setOpen] = useState(false)

    const submit = (data: UpsertOneEquipmentSchema) => {
        const subscribe = createOneEquipmentFn(data).then(() => {
            setOpen(false)
        })
        toast.promise(subscribe, {
            loading: 'Criando registro...',
            success: 'Equipamento criado com sucesso'
        })
    }

    return (
        <>
            <Dialog onOpenChange={setOpen} open={open}>
                <DialogTrigger asChild>
                    {children}
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle></DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                        <FormUpsertOneEquipment form={form} />
                    </Form>
                    <DialogFooter>
                        <Button className="bg-fieldlink-secondary hover:bg-fieldlink-secondary/80">Cancelar</Button>
                        <Button className="bg-fieldlink hover:bg-fieldlink/80" onClick={form.handleSubmit(submit)}>Salvar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}

const FormUpsertOneEquipment = ({ form }: { form: UseFormReturn<UpsertOneEquipmentSchema> }) => {

    return (
        <>
            <FormField
                name="profileUrl"
                control={form.control}
                render={({ field }) => (
                    <FormItem className="w-full flex flex-col items-center justify-center">
                        <PreviewAndImageUploader onUpdate={(pathUrl) => form.setValue(`profileUrl`, pathUrl)} />
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="model"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Modelo</FormLabel>
                        <FormDescription>Adicione aqui o modelo do equipamento</FormDescription>
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="manufacturer"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Fabricante</FormLabel>
                        <FormDescription>Informe o fabricante do equipamento</FormDescription>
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
                        <FormLabel>Equipamento</FormLabel>
                        <FormDescription>Informe tipo ao qual o equipamento se enquadra</FormDescription>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="selecione o tipo do equipamento..." />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {upsertOneEquipmentSchema.shape.type._def.values.map((item) => (
                                    <SelectItem key={item} value={item}>{item}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </>
    )
}

export { UpsertOneEquipment }