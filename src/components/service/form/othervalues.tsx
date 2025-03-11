import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { UpsertServiceBaseProps } from "../upsert.service"
import { useFieldArray } from "react-hook-form"
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { NEW_OTHER_VALUE } from "../functions"
import { CurrencyInput } from "@/components/global/money.input"
import { Trash } from "lucide-react"

const FormOtherValues = ({ form, index }: UpsertServiceBaseProps & { index: number }) => {

    const { fields, append, remove } = useFieldArray({ control: form.control, name: `works.${index}.otherValues`, keyName: '_id' })

    return (
        <>
            {fields.length > 0 && <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Valor</TableHead>
                        <TableHead>Ação</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {fields.map(({ _id }, index_) => (
                        <TableRow key={_id}>
                            <TableCell>{index_ + 1}</TableCell>
                            <TableCell>
                                <FormField
                                    name={`works.${index}.otherValues.${index_}.name`}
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
                            </TableCell>
                            <TableCell>
                                <FormField
                                    name={`works.${index}.otherValues.${index_}.price`}
                                    control={form.control}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                {/* <CurrencyInput {...field} onCallback={field.onChange}/> */}
                                                <Input type="number" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </TableCell>
                            <TableCell>
                                <Button variant="ghost" size="icon" onClick={() => remove(index_)}>
                                    <Trash />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>}
            <Button variant="link" onClick={() => append(NEW_OTHER_VALUE)}>Adicionar outro valor</Button>
        </>
    )
}

export { FormOtherValues }