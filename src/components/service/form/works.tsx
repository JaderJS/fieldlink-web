import { FieldArrayWithId, useFieldArray, UseFieldArrayReturn, UseFormReturn, useWatch } from "react-hook-form"
import { NEW_WORK, totalInWork, UpsertServiceSchema } from "../functions"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronsDownUp, Trash } from "lucide-react"
import { useState } from "react"
import { FormControl, FormDescription, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Input as InputMoney } from '@/components/global/input.money'
import { FormOrder } from "./order"
import { Editor } from "@/components/editor/editor"
import { InputCalendar } from "@/components/global/calendar"
import { TotalInWork } from "./func"
import { CurrencyInput } from "@/components/global/money.input"

const FormWorks = ({ form }: { form: UseFormReturn<UpsertServiceSchema> }) => {

    const works = useFieldArray({ control: form.control, name: 'works', keyName: 'cuid' })

    return (
        <>
            {works.fields.map((work, index) => (
                <FormWorkCard
                    key={index}
                    form={form}
                    field={work}
                    methods={works}
                    index={index}
                />
            ))}
            <Button className="w-full" variant="link" onClick={() => works.append(NEW_WORK)}>Adicionar novo trabalho?</Button>
        </>
    )
}

interface FormWorkCardProps {
    form: UseFormReturn<UpsertServiceSchema>
    field: FieldArrayWithId<UpsertServiceSchema, "works", "cuid">
    methods: UseFieldArrayReturn<UpsertServiceSchema, "works", "cuid">
    index: number
}

const FormWorkCard = ({ form, field, methods, index }: FormWorkCardProps) => {

    const [expand, setExpand] = useState(true)

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle className="flex gap-x-3">
                        <Button size="icon" variant="ghost" onClick={() => setExpand((prev) => !prev)}><ChevronsDownUp /></Button>
                        <FormField
                            name={`works.${index}.title`}
                            control={form.control}
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input {...field} className="border-none shadow-none text-3xl" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardTitle>
                    <CardDescription />
                </CardHeader>
                {expand && <CardContent className="flex flex-col gap-6">
                    <FormField
                        name={`works.${index}.content`}
                        control={form.control}
                        render={({ field }) => (
                            <FormItem className="text-muted-foreground">
                                <FormControl>
                                    <Editor
                                        content={field.value}
                                        onChange={field.onChange}
                                    />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="flex flex-wrap gap-x-6">

                        <FormField
                            name={`works.${index}.schedule.startDate`}
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="text-muted-foreground w-[250px]">
                                    <FormDescription>Data inicial</FormDescription>
                                    <FormControl>
                                        <InputCalendar
                                            value={field.value}
                                            onChange={field.onChange}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name={`works.${index}.schedule.endDate`}
                            control={form.control}
                            render={({ field }) => (
                                <FormItem className="text-muted-foreground w-[250px]">
                                    <FormDescription>Data prevista para finalização</FormDescription>
                                    <FormControl>
                                        <InputCalendar
                                            value={field.value}
                                            onChange={field.onChange}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>

                    <FormOrder form={form} index={index} />
                </CardContent>}
                <CardFooter className="flex justify-between">
                    <TotalInWork form={form} index={index} />
                        {/* <FormField
                            name={`works.${index}.total`}
                            control={form.control}
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <InputMoney {...field} type="currency" />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        /> */}
                    <Button variant="ghost" size="icon" onClick={() => methods.remove(index)}><Trash /></Button>
                </CardFooter>
            </Card>
        </>
    )
}

export { FormWorks }