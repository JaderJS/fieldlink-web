'use client'
import { useMutation } from "@tanstack/react-query"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Form, FormField } from "../ui/form"

const upsertOneEquipmentSchema = z.object({
    id: z.coerce.number().min(0),
    sn: z.string().min(1),
    model_id: z.string().cuid2(),
    groups: z.string()
})
type UpsertOneEquipmentSchema = z.infer<typeof upsertOneEquipmentSchema>

const UpsertOneEquipment = () => {
    const { mutateAsync: createOneEquipmentFn } = useMutation({})
    const form = useForm<UpsertOneEquipmentSchema>({ resolver: zodResolver(upsertOneEquipmentSchema) })
    const submit = (data: UpsertOneEquipmentSchema) => {
        console.log(data)
    }

    return (
        <>
            <Dialog>
                <DialogTrigger asChild>
                    <Button>New</Button>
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
                        <Button className="bg-fieldlink hover:bg-fieldlink/80">Salvar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}

const FormUpsertOneEquipment = ({ form }: { form: UseFormReturn<UpsertOneEquipmentSchema> }) => {
    return (
        <>

        </>
    )
}

export { UpsertOneEquipment }