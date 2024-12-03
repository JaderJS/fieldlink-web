'use client'
import { useMutation } from "@tanstack/react-query"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { createOneGroup } from "@/functions/groups"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import z from 'zod'
import { Select, SelectContent, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select"

const createOneGroupSchema = z.object({
    id: z.coerce.number(),
    name: z.string().min(3),
    description: z.string().optional(),
    type: z.enum(['group', 'private', 'all'])
})

export const UpsertGroups = () => {

    const { mutateAsync: createOneGroupFn } = useMutation({ mutationFn: createOneGroup })

    const form = useForm<z.infer<typeof createOneGroupSchema>>({
        resolver: zodResolver(createOneGroupSchema), defaultValues: {
            id: 0,
            name: "",
            type: 'group'
        }
    })

    const submit = (data: z.infer<typeof createOneGroupSchema>) => {
        console.log(data)
        // createOneGroupFn(data)
    }

    return (
        <>
            <Dialog>
                <DialogTrigger asChild>
                    <Button className="w-full">New</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle></DialogTitle>
                        <DialogDescription></DialogDescription>
                    </DialogHeader>

                    <Form {...form}>
                        <form className="space-y-4">
                            <FormField
                                control={form.control}
                                name="id"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>ID</FormLabel>
                                        <FormDescription>Adicione o id</FormDescription>
                                        <FormControl>
                                            <Input {...field} placeholder="1629" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo de grupo</FormLabel>
                                        <FormDescription>Qual seu grupo?</FormDescription>
                                        <FormControl>
                                            <Select>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Selecione um tipo" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {['group', 'private', 'all'].map((item, index) => (
                                                        <SelectItem key={index} value={item}>{item}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nome</FormLabel>
                                        <FormDescription>Como o grupo vai ser chamado?</FormDescription>
                                        <FormControl>
                                            <Input {...field} placeholder="Nome" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="description"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Descrição</FormLabel>
                                        <FormDescription>Descreva a utilização desse canal</FormDescription>
                                        <FormControl>
                                            <Input {...field} placeholder="Essa canal é destinado a lavoura" />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </form>
                    </Form>
                    <DialogFooter>
                        <Button onClick={form.handleSubmit(submit)}>Salvar alterações</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}