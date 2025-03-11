'use client'

import { useFieldArray } from "react-hook-form"
import { UpsertServiceBaseProps } from "../upsert.service"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { CurrencyInput } from "@/components/global/money.input"
import { Button } from "@/components/ui/button"
import { FileDiff, Trash } from "lucide-react"
import { NEW_TRANSACTION } from "../functions"
import { useQuery } from "@tanstack/react-query"
import { QUERY_KEY } from "@/core/keys"
import { getAllPeriods } from "@/functions/period"
import { SelectCreatable } from "@/components/global/select.create"
import { getBanks } from "@/functions/banks"
import { InputCalendar } from "@/components/global/calendar"

const FormInstallments = ({ form }: UpsertServiceBaseProps) => {

    const { fields, append, remove } = useFieldArray({ control: form.control, name: `payment.transactions`, keyName: '_id' })

    const { data: periods } = useQuery({
        queryKey: [QUERY_KEY.getPeriod],
        queryFn: getAllPeriods,
        select: data => data.periods,
        initialData: { periods: [] }
    })
    const { data: banks } = useQuery({
        queryKey: [QUERY_KEY.adm.getBanks],
        queryFn: getBanks,
        select: data => data.banks,
        initialData: { banks: [] }
    })

    const handleValue = (index: number, newValue: number) => {

        const remainingTotal = form.watch('payment.total') - newValue
        fields.map((f, index_) => {
            form.setValue(`payment.transactions.${index_}`, { ...f, value: remainingTotal / (fields.length - 1) })
        })

        const newField = fields.find((_, index_) => index_ === index)
        if (newField) {
            form.setValue(`payment.transactions.${index}`, { ...newField, value: newValue })
        }
    }


    return (
        <>
            {fields.length > 0 && <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Valor</TableHead>
                        <TableHead>Banco</TableHead>
                        <TableHead>Para?</TableHead>
                        <TableHead>Ação</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {fields.map(({ _id }, index) => (
                        <TableRow key={_id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>
                                <FormField
                                    name={`payment.transactions.${index}.periodId`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <SelectCreatable
                                                    placeholder="Período"
                                                    defaultValue={field.value !== 0 ? [`${field.value}`] : undefined}
                                                    options={periods?.map(({ id, name }) => ({ value: `${id}`, label: name }))}
                                                    onValueChange={(values) => field.onChange(values[0])}
                                                />
                                            </FormControl>
                                            <FormMessage className="text-xs text-nowrap" />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>
                            <TableCell>
                                <FormField
                                    name={`payment.transactions.${index}.value`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <Input {...field} type="number" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>
                            <TableCell>
                                <FormField
                                    name={`payment.transactions.${index}.bankId`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem className="max-w-[120px]">
                                            <FormControl>
                                                <SelectCreatable
                                                    placeholder="Bancos"
                                                    defaultValue={field.value !== 0 ? [`${field.value}`] : undefined}
                                                    options={banks?.map(({ id, name }) => ({ value: `${id}`, label: name }))}
                                                    onValueChange={(values) => field.onChange(values[0])}
                                                />
                                            </FormControl>
                                            <FormMessage className="text-xs text-nowrap" />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>
                            <TableCell>
                                <FormField
                                    name={`payment.transactions.${index}.fromAt`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem className="max-w-[120px]">
                                            <FormControl>
                                                <InputCalendar value={field.value} onChange={field.onChange} />
                                            </FormControl>
                                            <FormMessage className="text-xs text-nowrap" />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>
                            <TableCell>
                                <Button disabled={index === 0} variant="ghost" size="icon" onClick={() => remove(index)}>
                                    <Trash />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>}
            <Button className="w-full" variant="link" onClick={() => append(NEW_TRANSACTION)}>Adicionar parcela</Button>
        </>
    )
}

export { FormInstallments }