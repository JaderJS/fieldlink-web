import { Switch } from "@/components/ui/switch"
import { UpsertServiceBaseProps } from "../upsert.service"
import { FormProducts } from "./products"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { FormOtherValues } from "./othervalues"
import { SelectCreatable } from "@/components/global/select.create"
import { CheckCheck, Flag, Package, PackageCheck, PackagePlus } from "lucide-react"

const FormOrder = ({ form, index }: UpsertServiceBaseProps & { index: number }) => {

    const hasOrder = form.watch(`works.${index}.hasOrder`)

    const options = [
        { value: "INIT", label: "Iniciado", icon: Package },
        { value: "PROCESS", label: "A caminho", icon: PackagePlus },
        { value: "FINISHED", label: "Entregue", icon: PackageCheck }
    ]

    return (
        <>
            <div className="flex flex-wrap gap-x-6">

                <FormField
                    name={`works.${index}.hasOrder`}
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="flex-1 flex flex-row items-center justify-between rounded-lg border p-3 shadow-xs">
                            <div className="space-y-0.5">
                                <FormLabel>Adicionar produtos?</FormLabel>
                                <FormDescription>
                                    Caso o trabalho exigiu algum produto do estoque, marque essa opção
                                </FormDescription>
                            </div>
                            <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                            />
                        </FormItem>
                    )}
                />
                {hasOrder && <FormField
                    name={`works.${index}.order.status`}
                    control={form.control}
                    render={({ field }) => (
                        <FormItem className="flex flex-col items-center justify-between rounded-lg border p-3 shadow-xs">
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
                />}
            </div>

            {hasOrder && <FormProducts form={form} index={index} />}
            <FormOtherValues form={form} index={index} />
        </>
    )
}

export { FormOrder }