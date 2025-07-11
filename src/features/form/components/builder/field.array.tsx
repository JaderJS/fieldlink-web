import { Button } from "@/components/ui/button"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Trash } from "lucide-react"
import { Input } from "react-aria-components"
import { FieldValues, useFieldArray, UseFormReturn } from "react-hook-form"
import { ZodTypeAny } from "zod"

type BuilderFieldArrayProps<T extends FieldValues> = {
    methods: UseFormReturn<T>
    fieldSchema: ZodTypeAny
    formRef: React.RefObject<{ submit: (data: any) => void } | null>
    path: string
}

export const BuilderFieldArray = ({ methods, fieldSchema, path, formRef }: BuilderFieldArrayProps<any>) => {
    const { fields, append, remove } = useFieldArray({ control: methods.control, name: path, keyName: "key" })

    const itemShape = fieldSchema._def.type.shape
    const header = Object.keys(itemShape).concat("actions")

    return (
        <div key={path} className="flex flex-col space-y-1">
            <Table>
                <TableHeader>
                    <TableRow>
                        {header.map((name) => (
                            <TableHead key={name}>{name}</TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {fields.map((field, index) => (
                        <TableRow key={field.key}>
                            {Object.entries(itemShape).map(([k, s]) => {
                                const itemPath = `${path}.${index}.${k}`
                                return (
                                    <TableCell key={itemPath}>
                                        <FormField
                                            name={itemPath}
                                            control={methods.control}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <Input
                                                            {...field}
                                                            onBlur={() => methods.handleSubmit(formRef.current?.submit!)()}
                                                        />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </TableCell>
                                )
                            })}
                            <TableCell>
                                <Button
                                    variant="destructive"
                                    size="icon"
                                    type="button"
                                    onClick={() => {
                                        remove(index)
                                        methods.handleSubmit(formRef.current?.submit!)()
                                    }}
                                >
                                    <Trash />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter>
                    <TableRow>
                        <TableCell colSpan={header.length - 1}></TableCell>
                        <TableCell className="text-right">
                            <Button
                                size={"sm"}
                                variant="link"
                                type="button"
                                onClick={() => append({})}
                            >
                                <Plus /> {path}
                            </Button>
                        </TableCell>
                    </TableRow>
                </TableFooter>
            </Table>


        </div >

    )
}

