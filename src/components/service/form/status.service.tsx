import { UseFormReturn } from "react-hook-form";
import { UpsertServiceSchema } from "../functions";
import { SelectCreatable } from "@/components/global/select.create";
import { Ban, Check, Loader, Newspaper, Play } from "lucide-react";
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";

const FormStatusService = ({ form }: { form: UseFormReturn<UpsertServiceSchema> }) => {
    const options = [
        { value: 'STARTED', label: "Inicio", icon: Play },
        { value: 'PENDING', label: "Pendente", icon: Loader },
        { value: 'FINISHED', label: 'Finalizado', icon: Check },
        { value: 'DROPPED', label: 'Encerrado', icon: Ban }
    ]

    return (
        <>
            <FormField
                name="status"
                control={form.control}
                render={({ field }) => (
                    <FormItem className="min-w-[250px]">
                        <FormControl>
                            <SelectCreatable
                                placeholder="Selecione o status do serviço"
                                defaultValue={[`${field.value}`]}
                                options={options}
                                onValueChange={(values) => field.onChange(values[0])}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        </>
    )
}

export { FormStatusService }