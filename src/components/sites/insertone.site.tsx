import { Attributes, ChangeEvent, ChangeEventHandler, ReactNode, useEffect, useState } from "react"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { useFieldArray, UseFieldArrayReturn, useForm, UseFormReturn } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Check, ChevronsUpDown, Loader, Plus, Trash } from "lucide-react"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { useHookFormMask, withMask } from 'use-mask-input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createOneOrMoreSiteInProperty, deleteOneSite, findOtherSites, getOneSite, getSites, upsertOneOrManySiteInProperty } from "@/functions/sites"
import { Switch } from "../ui/switch"
import { toast } from "sonner"
import { getCoordinateByCity, randomLocation } from "@/functions/global"
import { getSitesByLocation } from "@/functions/locations"
import { Label } from "../ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "../ui/command"
import { cn } from "@/lib/utils"

const insertOneOrManySitesSchema = z.object({
    sites: z.array(z.object({
        _id: z.string().cuid2().optional(),
        type: z.enum(['analog', 'digital']),
        frequency: z.object({
            tx: z.coerce.number().min(0),
            rx: z.coerce.number().min(0),
        }),
        system: z.object({
            analog: z.object({
                type: z.enum(['CSQ', 'TPL', 'DPL']),
                encoder: z.coerce.number().min(0).optional(),
                decoder: z.coerce.number().min(0).optional(),
                invert: z.boolean().optional(),
            }).optional(),
            digital: z.object({
                colorCode: z.coerce.number().min(0).max(15),
                slot: z.coerce.number().min(0).max(2)
            }).optional()
        }),
        coordinate: z.object({
            name: z.string().default('PTMP'),
            location: z.object({
                type: z.enum(['Point']).default('Point'),
                coordinates: z.array(z.coerce.number()).length(2)
            })
        })
    })).min(1)
})

type InsertOneOrManySitesSchema = z.infer<typeof insertOneOrManySitesSchema>

interface InsertOneSiteProps {
    property_id: string
    site_id?: string
    children: ReactNode
    onSave?: () => void
}

const InsertOneSite = ({ children, property_id, site_id, onSave }: InsertOneSiteProps) => {

    const { data: randomLocationQuery } = useQuery({ queryKey: ['random-location'], queryFn: randomLocation, initialData: [0, 0] })
    const queryClient = useQueryClient()

    const DEFAULT: InsertOneOrManySitesSchema = {
        sites: [{
            type: 'analog',
            frequency: {
                rx: 154E6,
                tx: 154E6
            },
            system: {
                analog: { type: 'CSQ' }
            },
            coordinate: {
                name: "PTMP",
                location: {
                    type: 'Point',
                    coordinates: randomLocationQuery
                }
            }
        }]
    }
    const { data: site } = useQuery({ queryKey: ['get-one-site', { property_id, site_id }], queryFn: getOneSite, enabled: !!site_id })
    console.log(site)
    const { mutateAsync: upsertOneOrMoreSiteInPropertyFn } = useMutation({ mutationFn: upsertOneOrManySiteInProperty })

    // const { mutateAsync: createOneOrMoreSiteInPropertyFn } = useMutation({ mutationFn: createOneOrMoreSiteInProperty })
    const form = useForm<InsertOneOrManySitesSchema>({
        resolver: zodResolver(insertOneOrManySitesSchema),
        defaultValues: { sites: DEFAULT.sites },
    })
    const arraySite = useFieldArray({ name: 'sites', control: form.control })
    const [open, setOpen] = useState(false)

    const submit = (data: InsertOneOrManySitesSchema) => {

        const { success, data: data_ } = insertOneOrManySitesSchema.transform(({ sites }) => {
            const refineSites = sites.map((site) => {
                if (site.type === 'analog') {
                    return { ...site, system: { analog: { ...site.system.analog } } }
                }
                return { ...site, system: { digital: { ...site.system.digital } } }
            })
            return refineSites
        }).safeParse(data)

        if (!success) {
            return
        }

        const process = upsertOneOrMoreSiteInPropertyFn({ property_id, body: { sites: data_ } }).then(() => {
            queryClient.invalidateQueries({ queryKey: ['property', property_id] })
            onSave?.()
            setOpen(false)
        })
        toast.promise(process, {
            loading: 'Salvando valores...',
            success: 'Salvo com sucesso'
        })
    }

    useEffect(() => {
        if (!site?.site) {
            return
        }
        const { frequency, system, coordinate, _id } = site.site
        const type = !!system.analog ? 'analog' : 'digital'
        form.reset({
            sites: [{
                _id: _id,
                type: type,
                frequency: { rx: frequency.rx, tx: frequency.tx },
                system: system,
                coordinate: { name: coordinate?.name, location: { coordinates: coordinate?.location.coordinates, type: 'Point' } }
            }]
        })
    }, [site])

    return (
        <>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    {children}
                </DialogTrigger>
                <DialogContent >
                    <DialogHeader>
                        <DialogTitle>Adicionar novo site</DialogTitle>
                        <DialogDescription>Adicione as informações pertinentes ao sites</DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                        <FormInsertOneOrManySites form={form} arrayForm={arraySite} />
                    </Form>
                    <DialogFooter>
                        <Button className="bg-fieldlink-secondary" onClick={() => setOpen(false)}>Cancelar</Button>
                        <Button className="bg-fieldlink" onClick={form.handleSubmit(submit)}>Salvar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}

const FormInsertOneOrManySites = ({ form, arrayForm }: { form: UseFormReturn<InsertOneOrManySitesSchema>, arrayForm: UseFieldArrayReturn<InsertOneOrManySitesSchema> }) => {

    const { fields, append, remove } = arrayForm
    const [textErrors, setTextErrors] = useState<string | undefined>(undefined)
    const [showChoiceCity, setShowChoiceCity] = useState(false)
    const { data: randomLocationQuery } = useQuery({ queryKey: ['random-location'], queryFn: randomLocation, initialData: [0, 0] })

    const { mutateAsync: getSiteByLocationFn, data: otherSitesLocations } = useMutation({ mutationFn: getSitesByLocation })
    const { mutateAsync: findOtherSitesFn, data } = useMutation({ mutationFn: findOtherSites })
    const DEFAULT_APPEND = {
        type: 'analog' as 'analog',
        frequency: {
            rx: 152E6,
            tx: 152E6
        },
        system: {
            analog: {
                type: 'CSQ' as 'CSQ',
            }
        },
        coordinate: {
            location: {
                type: 'Point' as 'Point',
                coordinates: randomLocationQuery
            }, name: 'PTMP'
        }
    }


    const handleFrequency = (event: ChangeEvent<HTMLInputElement>, index: number) => {
        if (event.target.name.endsWith('tx')) {
            form.setValue(`sites.${index}.frequency.tx`, parseInt(event.target.value))
        }
        if (event.target.name.endsWith('rx')) {
            form.setValue(`sites.${index}.frequency.rx`, parseInt(event.target.value))
        }
        const frequency = form.watch(`sites.${index}.frequency`)
        findOtherSitesFn({ frequency: { ...frequency } }).then((res) => {
            if (res.properties.length !== 0) {
                form.setError(`sites.${index}.frequency.tx`, { message: res?.msg })
                form.setError(`sites.${index}.frequency.rx`, { message: res?.msg })
                return
            }
            form.clearErrors(`sites.${index}.frequency.tx`)
            form.clearErrors(`sites.${index}.frequency.rx`)
        })
    }

    const handleCoordinates = (event: ChangeEvent<HTMLInputElement>, index: number, field: number[], name: string) => {
        const { success, data: value } = z.coerce.number().safeParse(event.target.value)

        if (!success) {
            return
        }

        const coordinates = [
            name === 'longitude' ? value : field[0],
            name === 'latitude' ? value : field[1],
        ]

        form.setValue(`sites.${index}.coordinate.location.coordinates`, coordinates)

        if (name === 'latitude' && value > 90 || value < -90) {
            form.setError(`sites.${index}.coordinate.location.coordinates`, { message: 'Valores inválidos' })
            return
        }
        if (name === 'longitude' && value > 180 || value < -180) {
            form.setError(`sites.${index}.coordinate.location.coordinates`, { message: 'Valores inválidos' })
            return
        }

        getSiteByLocationFn({ longitude: coordinates[0], latitude: coordinates[1], maxDistance: 30E3 }).then((resp) => {
            if (resp?.properties?.length === 0) {
                form.clearErrors(`sites.${index}.coordinate.location.coordinates`)
                setTextErrors(undefined)
                return
            }
            form.setError(`sites.${index}.coordinate.location.coordinates`, { message: 'Existem propriedades muito próximas a essa, tome cuidado' })
            setTextErrors(resp.msg)
        })

    }

    const handleChoiceCoordinateByCity = ({ lat, lon }: { lat: number, lon: number }, index: number) => {
        form.setValue(`sites.${index}.coordinate.location.coordinates`, [lon, lat])
    }

    return (
        <>
            {fields.map((site, index) => (
                <div key={index} className="flex flex-col gap-y-1 border p-3 rounded-lg ">
                    <div className="flex gap-x-1">
                        <FormField
                            control={form.control}
                            name={`sites.${index}.frequency.tx`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>TX</FormLabel>
                                    {/* <FormControl ref={withMask('integer', { suffix: ' MHz', numericInput: false, rightAlign: true, groupSeparator: '.', autoUnmask: true })}> */}
                                    <FormControl>
                                        <Input
                                            name={field.name}
                                            placeholder="RX"
                                            ref={field.ref}
                                            value={field.value}
                                            onBlur={field.onBlur}
                                            onChange={(e) => handleFrequency(e, index)}
                                        />
                                    </FormControl>
                                    <FormMessage className="text-[0.5rem]" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`sites.${index}.frequency.rx`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>RX</FormLabel>
                                    {/* <FormControl ref={withMask("999.999.999 MHz", { autoUnmask: true })}> */}
                                    <FormControl>
                                        <Input
                                            name={field.name}
                                            placeholder="RX"
                                            ref={field.ref}
                                            value={field.value}
                                            onBlur={field.onBlur}
                                            onChange={(e) => handleFrequency(e, index)}
                                        />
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
                                    <FormLabel>Tecnologia</FormLabel>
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

                    {form.watch(`sites.${index}.type`) === 'analog' && <div className="flex gap-x-1">
                        <FormField
                            control={form.control}
                            name={`sites.${index}.system.analog.type`}
                            render={({ field }) => (
                                <FormItem className="w-full">
                                    <FormLabel>Silenciador</FormLabel>
                                    <Select
                                        defaultValue={field.value}
                                        onValueChange={field.onChange}
                                    >
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Silenciador..." />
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
                        {form.watch(`sites.${index}.system.analog.type`) !== 'CSQ' && <>
                            <FormField
                                control={form.control}
                                name={`sites.${index}.system.analog.encoder`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Encoder</FormLabel>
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
                                        <FormLabel>Decoder</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Dec" {...field} />
                                        </FormControl>
                                        <FormMessage className="text-[0.5rem]" />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name={`sites.${index}.system.analog.invert`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel htmlFor="invert">DPL invertido?</FormLabel>
                                        <FormControl>
                                            <Switch checked={field.value} onCheckedChange={field.onChange} />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                        </>}
                    </div>}

                    {form.watch(`sites.${index}.type`) === 'digital' && <div className="flex gap-x-1">
                        <FormField
                            control={form.control}
                            name={`sites.${index}.system.digital.slot`}
                            render={({ field }) => (
                                <FormItem className="w-full">
                                    <FormLabel>Slot</FormLabel>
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
                                            {Array.from({ length: 2 }).map((_, index) => <SelectItem key={index.toString()} value={index.toString()}>{index}</SelectItem>)}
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
                                    <FormLabel>Color Code</FormLabel>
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
                                            {Array.from({ length: 2 }).map((_, index) => <SelectItem key={index.toString()} value={index.toString()}>{index}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage className="text-[0.5rem]" />
                                </FormItem>
                            )}
                        />

                    </div>}

                    {showChoiceCity && <div className="flex gap-x-1" >
                        <FormField
                            control={form.control}
                            name={`sites.${index}.coordinate.name`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ponto</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ponto" {...field} />
                                    </FormControl>
                                    <FormMessage className="text-[0.5rem]" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`sites.${index}.coordinate.location.coordinates`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Latitude</FormLabel>
                                    <FormControl>
                                        <Input
                                            ref={field.ref}
                                            name={field.name}
                                            placeholder="Latitude"
                                            value={field.value[1]}
                                            onBlur={field.onBlur}
                                            onChange={(e) => handleCoordinates(e, index, field.value, 'latitude')}
                                        />
                                    </FormControl>
                                    <FormMessage className="text-[0.5rem]" />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name={`sites.${index}.coordinate.location.coordinates`}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Longitude</FormLabel>
                                    <FormControl>
                                        <Input
                                            ref={field.ref}
                                            name={field.name}
                                            placeholder="Longitude"
                                            value={field.value[0]}
                                            onBlur={field.onBlur}
                                            onChange={(e) => handleCoordinates(e, index, field.value, 'longitude')}
                                        />
                                    </FormControl>
                                    <FormMessage className="text-[0.5rem]" />
                                </FormItem>
                            )}
                        />

                    </div >}

                    <div className="flex gap-x-1" >

                        <div className="flex flex-row items-center justify-between rounded-lg border p-4 w-full">
                            <div className="space-y-0.5">
                                <Label className="text-base" htmlFor="choiceCity">Adicionar cidade como local?</Label>
                                <p className="text-[0.8rem] text-muted-foreground">Se desejar pode adicionar selecionar uma cidade como sendo o local do site</p>
                            </div>
                            <Switch
                                id="choiceCity"
                                checked={showChoiceCity}
                                onCheckedChange={() => setShowChoiceCity((prev) => !prev)}
                            />
                        </div>

                    </div>

                    {showChoiceCity && <div className="flex gap-x-1" >
                        <MySelectWithFindComponent onChange={(e) => handleChoiceCoordinateByCity(e, index)} />
                    </div>}

                    <Button variant="destructive" onClick={() => remove(index)}><Trash /></Button>
                    <span className="text-destructive text-sm">{textErrors}</span>
                </div >
            ))}

            {fields.length < 2 && <Button onClick={() => append(DEFAULT_APPEND)}><Plus /></Button>}
        </>
    )
}

const MySelectWithFindComponent = ({ onChange }: { onChange?: (data: { lat: number, lon: number }) => void }) => {
    const [open, setOpen] = useState(false)
    const [value, setValue] = useState("")
    const [input, setInput] = useState("")

    const { data: city, isLoading, isFetching } = useQuery({
        enabled: input?.length > 3,
        queryKey: ['Find-coordinates-by-city', { cityName: input }],
        queryFn: getCoordinateByCity,
        initialData: []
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
                        {value
                            ? city.find((city) => city.name === value)?.name
                            : "Selecione uma cidade..."}

                        {isFetching ? <Loader className="animate-spin" /> : <ChevronsUpDown className="opacity-50" />}

                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                    <Command>
                        <CommandInput
                            placeholder="Nenhuma cidade encontrada..."
                            onChangeCapture={(e) => setInput((e.target as HTMLInputElement).value)}
                        />
                        <CommandList>
                            <CommandEmpty>Nenhuma cidade encontrada.</CommandEmpty>

                            <CommandGroup>
                                {!isFetching && city.map((city) => (
                                    <CommandItem
                                        key={city.place_id}
                                        value={city.name}
                                        onSelect={(currentValue) => {
                                            setValue(currentValue === value ? "" : currentValue)
                                            onChange?.({ lat: city.lat, lon: city.lon })
                                            setOpen(false)
                                        }}
                                    >
                                        {city.name}
                                        <Check
                                            className={cn(
                                                "ml-auto",
                                                value === city.name ? "opacity-100" : "opacity-0"
                                            )}
                                        />
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                            <CommandGroup>
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </>
    )
}

export { InsertOneSite }