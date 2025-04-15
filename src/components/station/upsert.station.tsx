import { useForm } from "react-hook-form"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { zodResolver } from "@hookform/resolvers/zod"
import { DEFAULT_STATION_SCHEMA, UpsertStationSchema, upsertStationSchema } from "./functions"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { getStation, getStations, Station } from "@/functions/stations"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
import { SelectCreatable } from "../global/select.create"
import { useEffect } from "react"
import { toast } from "sonner"
import { useQuery } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"

export const UpsertStation = ({ station }: { station?: Station }) => {

    const form = useForm<UpsertStationSchema>({
        resolver: zodResolver(upsertStationSchema),
        defaultValues: !!station ? {
            id: station.id,
            content: station.content,
            isActive: station.isActive,
            latitude: station.latitude,
            longitude: station.longitude,
            propertyId: station.property.id,
            rx: station.rx,
            tx: station.tx,
            type: station.digital ? "digital" : "analog",
            digital: {
                slot: station.digital?.slot,
                colorCode: station.digital?.colorCode,
            }
        } : DEFAULT_STATION_SCHEMA
    })

    const { data } = useQuery({
        queryKey: [QUERY_KEY.getStations, { tx: form.watch('tx'), rx: form.watch('rx'), isActive: false }],
        queryFn: getStations,
        select: data => data.stations
    })

    console.log("QUERY", data)

    const submit = (data: UpsertStationSchema) => {
        console.log(data)
    }

    const typeObserver = form.watch('type')

    useEffect(() => {
        toast.warning(<pre>{JSON.stringify(form.formState.errors, null, 2)}</pre>)
    }, [form.formState.errors])

    return (
        <>
            <Form {...form}>
                <div className="flex gap-x-3">
                    <FormField
                        name="rx"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormControl>
                                    <Input placeholder="RX" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        name="tx"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormControl>
                                    <Input placeholder="TX" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <FormField
                    name="latitude"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Input placeholder="Latitude" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    name="longitude"
                    control={form.control}
                    render={({ field }) => (
                        <FormItem>
                            <FormControl>
                                <Input placeholder="Longitude" {...field} />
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
                            <FormControl>
                                <RadioGroup
                                    onValueChange={field.onChange}
                                    defaultValue={`${field.value}`}
                                    className="flex items-center gap-x-12"
                                >
                                    <FormItem className="flex items-center space-x-3 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value="digital" />
                                        </FormControl>
                                        <FormLabel className="font-normal">
                                            Digital
                                        </FormLabel>
                                    </FormItem>
                                    <FormItem className="flex items-center space-x-3 space-y-0">
                                        <FormControl>
                                            <RadioGroupItem value="analog" />
                                        </FormControl>
                                        <FormLabel className="font-normal">
                                            Analógio
                                        </FormLabel>
                                    </FormItem>
                                </RadioGroup>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                {typeObserver === 'digital' && <div className="flex gap-x-3 w-full">
                    <FormField
                        name="digital.slot"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormControl>
                                    <SelectCreatable
                                        defaultValue={[`${field.value}`]}
                                        options={Array.from({ length: 2 }).map((_, index) => ({ value: String(index), label: String(index) }))}
                                        onValueChange={(values) => field.onChange(values[0])}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        name="digital.colorCode"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="flex-1">
                                <FormControl>
                                    <SelectCreatable
                                        defaultValue={[`${field.value}`]}
                                        options={Array.from({ length: 16 }).map((_, index) => ({ value: String(index), label: String(index) }))}
                                        onValueChange={(values) => field.onChange(values[0])}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>}
                {typeObserver === 'analog' && <>
                    <FormField
                        name="analog.silent"
                        control={form.control}
                        render={({ field }) => (
                            <FormItem>
                                <FormControl>
                                    <RadioGroup
                                        onValueChange={field.onChange}
                                        defaultValue={`${field.value}`}
                                        className="flex items-center gap-x-12"
                                    >
                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                            <FormControl>
                                                <RadioGroupItem value="CSQ" />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                                CSQ
                                            </FormLabel>
                                        </FormItem>
                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                            <FormControl>
                                                <RadioGroupItem value="TPL" />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                                TPL
                                            </FormLabel>
                                        </FormItem>
                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                            <FormControl>
                                                <RadioGroupItem value="DPL" />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                                DPL
                                            </FormLabel>
                                        </FormItem>
                                    </RadioGroup>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    {form.watch('analog.silent') !== 'CSQ' && <div className="flex gap-x-3">
                        <FormField
                            name="analog.encoder"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="flex-1">
                                    <FormControl>
                                        <Input placeholder="Encoder" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name="analog.decoder"
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="flex-1">
                                    <FormControl>
                                        <Input placeholder="Decoder" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>}

                </>}

                <FormField
                    name="content"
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

                <Button variant="confirm" onClick={form.handleSubmit(submit)}>Salvar</Button>
            </Form>
        </>
    )
}
