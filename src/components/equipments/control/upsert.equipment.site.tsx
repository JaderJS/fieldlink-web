'use client'
import { useMutation, useQuery } from "@tanstack/react-query"
import { Button } from "../../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../../ui/dialog"
import { useFieldArray, useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../../ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Check, ChevronsUpDown, Loader } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { associateEquipmentInSite, getAllModelEquipments } from "@/functions/equipment"
import { getColorByFirstLetter } from "@/components/utils"
import Link from "next/link"
import { Property } from "@/functions/properties"
import { toast } from "sonner"
import { getGroupsByProperty } from "@/functions/groups"
import { MultiSelect } from "@/components/ui/multi-select"

const upsertOneEquipmentInSiteSchema = z.object({
    id: z.coerce.number().min(0),
    sn: z.string().min(1),
    groups: z.array(z.object({
        id: z.coerce.number().min(0),
        name: z.string().min(1),
        description: z.string(),
        type: z.enum(['group', 'private', 'all'])
    })).optional(),
    groups_ids: z.array(z.string().cuid2()).min(1),
    equipmentModel_id: z.string().cuid2(),
    property_id: z.string().cuid2()
})
export type UpsertOneEquipmentInSiteSchema = z.infer<typeof upsertOneEquipmentInSiteSchema>

const DEFAULT: UpsertOneEquipmentInSiteSchema = {
    id: 0,
    sn: "",
    equipmentModel_id: "",
    groups_ids: [],
    property_id: ""
}
const UpsertOneEquipmentInSite = ({ property }: { property: Property }) => {
    const { mutateAsync: createOneEquipmentFn } = useMutation({ mutationFn: associateEquipmentInSite })
    const form = useForm<UpsertOneEquipmentInSiteSchema>({ resolver: zodResolver(upsertOneEquipmentInSiteSchema), defaultValues: { ...DEFAULT, property_id: property._id } })

    const submit = (data: UpsertOneEquipmentInSiteSchema) => {
        const subscribe = createOneEquipmentFn(data).then((resp) => {
            console.log(resp)
        })
        toast.promise(subscribe, {
            loading: 'Inscrevendo o equipamento na propriedade...',
            success: 'Equipamento salvo com sucesso'
        })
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
                        <FormUpsertOneEquipment form={form} property={property} />
                    </Form>
                    <DialogFooter>
                        <Button className="bg-fieldlink-secondary hover:bg-fieldlink-secondary/80" >Cancelar</Button>
                        <Button className="bg-fieldlink hover:bg-fieldlink/80" onClick={form.handleSubmit(submit)}>Salvar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}

const FormUpsertOneEquipment = ({ form, property }: { form: UseFormReturn<UpsertOneEquipmentInSiteSchema>, property: Property }) => {

    const groupsArray = useFieldArray({ control: form.control, name: 'groups' })
    const { data, isPending } = useQuery({ queryKey: ['find-many-groups-in-property', { property_id: property._id }], queryFn: getGroupsByProperty, initialData: { groups: [] } })

    return (
        <>
            <FormField
                name="id"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>ID</FormLabel>
                        <FormDescription>Adicione o ID do equipamento</FormDescription>
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="sn"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Numero serial</FormLabel>
                        <FormDescription>Adicione o numero de serial, ele deve ser único para cada equipamento</FormDescription>
                        <FormControl>
                            <Input {...field} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="equipmentModel_id"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Modelo</FormLabel>
                        <FormDescription>Não encontrou o equipamento na lista? <Link href="#" className="underline">Cadastre-o agora</Link></FormDescription>
                        <FormControl>
                            <MySelectWithFindComponent onChange={field.onChange} />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                name="groups_ids"
                disabled={isPending}
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Grupos</FormLabel>
                        <FormDescription>Não encontrou o equipamento na lista? <Link href="#" className="underline">Cadastre-o agora</Link></FormDescription>
                        <FormControl>
                            <MultiSelect
                                options={data?.groups.map(({ name, _id }) => ({ label: name, value: _id }))}
                                onValueChange={(value) => form.setValue(`groups_ids`, value)}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </>
    )
}

const MySelectWithFindComponent = ({ onChange }: { onChange?: (_id: string) => void }) => {
    const [open, setOpen] = useState(false)
    const [value, setValue] = useState("")

    const { data: equipments, isLoading, isFetching } = useQuery({
        queryKey: ['get-model-equipments'],
        queryFn: getAllModelEquipments,
        initialData: [],
        networkMode: 'offlineFirst'
    })
    return (
        <>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between"
                    >
                        {value ? <>
                            <span>{equipments.find((equipment) => equipment.model === value)?.model}</span>
                            <span className={cn(getColorByFirstLetter(value))}>
                                {equipments.find((equipment) => equipment.model === value)?.manufacturer}
                            </span>
                        </> : "Selecione um equipamento..."}

                        {isFetching ? <Loader className="animate-spin" /> : <ChevronsUpDown className="opacity-50" />}

                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[460px] p-0">
                    <Command>
                        <CommandInput
                            placeholder="Nenhuma cidade encontrada..."
                        />
                        <CommandList>
                            <CommandEmpty>Nenhuma cidade encontrada.</CommandEmpty>

                            <CommandGroup heading="Móvel">
                                {!isFetching && equipments.filter((e) => e.type === 'mobile').map((equipment) => (
                                    <CommandItem
                                        key={equipment._id}
                                        value={equipment.model}
                                        onSelect={(currentValue) => {
                                            setValue(currentValue === value ? "" : currentValue)
                                            onChange?.(equipment._id)
                                            setOpen(false)
                                        }}
                                    >
                                        <span>{equipment.model}</span>
                                        <span className={cn(getColorByFirstLetter(equipment.manufacturer), "")}> {equipment.manufacturer}</span>
                                        <Check
                                            className={cn(
                                                "ml-auto",
                                                value === equipment.model ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                            <CommandGroup heading="Portátil">
                                {!isFetching && equipments.filter((e) => e.type === 'portable').map((equipment) => (
                                    <CommandItem
                                        key={equipment._id}
                                        value={equipment.model}
                                        onSelect={(currentValue) => {
                                            setValue(currentValue === value ? "" : currentValue)
                                            onChange?.(equipment._id)
                                            setOpen(false)
                                        }}
                                    >
                                        <span>{equipment.model}</span>
                                        <span className={cn(getColorByFirstLetter(equipment.manufacturer), "text-muted-foreground")}> {equipment.manufacturer}</span>
                                        <Check
                                            className={cn(
                                                "ml-auto",
                                                value === equipment.model ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                            <CommandGroup heading="Repetidora">
                                {!isFetching && equipments.filter((e) => e.type === 'repeater').map((equipment) => (
                                    <CommandItem
                                        key={equipment._id}
                                        value={equipment.model}
                                        onSelect={(currentValue) => {
                                            setValue(currentValue === value ? "" : currentValue)
                                            onChange?.(equipment._id)
                                            setOpen(false)
                                        }}
                                    >
                                        <span>{equipment.model}</span>
                                        <span className="text-muted-foreground"> {equipment.manufacturer}</span>
                                        <Check
                                            className={cn(
                                                "ml-auto",
                                                value === equipment.model ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </>
    )
}

export { UpsertOneEquipmentInSite }