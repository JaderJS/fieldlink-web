import { Switch } from "@/components/ui/switch"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { FormOtherValues } from "./othervalues"
import { SelectCreatable } from "@/components/global/select.create"
import { CheckCheck, Flag, Package, PackageCheck, PackagePlus } from "lucide-react"
import { UpsertBaseCartProps } from "../upsert.cart"
import { FormProducts } from "./products"

const FormOrder = ({ form }: UpsertBaseCartProps) => {


    const options = [
        { value: "INIT", label: "Iniciado", icon: Package },
        { value: "PROCESS", label: "A caminho", icon: PackagePlus },
        { value: "FINISHED", label: "Entregue", icon: PackageCheck }
    ]

    return (
        <>
            <div className="flex flex-wrap gap-x-6">

                <FormField
                    name={`cart.status`}
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="flex flex-col items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <FormLabel>Status do(s) produto(s)</FormLabel>
                                <FormDescription>
                                    Qual o status de entrega se encontra os produtos fornecidos?
                                </FormDescription>
                            </div>
                            <FormControl>
                                <SelectCreatable
                                    defaultValue={!!field.value ? [`${field.value}`] : undefined}
                                    options={options}
                                    onValueChange={(values) => field.onChange(values[0])}
                                />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
            </div>

            <FormProducts form={form} />
            <FormOtherValues form={form} />
        </>
    )
}

export { FormOrder }