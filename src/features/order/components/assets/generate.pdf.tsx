'use client'

import { FieldValues, useForm, UseFormReturn } from "react-hook-form"
import { UpsertOrderSchema } from "../../schema/upsert.schema"
import { Nf, PDFDownloadLink } from "@/features/nf"
import { Button } from "@/components/ui/button"
import { useQuery } from "@tanstack/react-query"
import { KEYS } from "@/core/keys"
import { getClients } from "@/features/client/service/client.crud"
import { getCompanies } from "@/features/company/services/company.crud"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FormField, FormItem } from "@/components/ui/form"

interface FormProps<T extends FieldValues> {
    form: UseFormReturn<T>
    onAutoSave: (data: T) => void
    className?: string
}

const nfeSchema = z.object({
    type: z.enum(["Orçamento", "Manutenção", "Venda", "Manutenção/Venda"])
})

type NfeSchema = z.infer<typeof nfeSchema>

const GeneratePDFInOrder = ({ form }: FormProps<UpsertOrderSchema>) => {

    const { watch, control } = useForm<NfeSchema>({ resolver: zodResolver(nfeSchema), defaultValues: { type: "Orçamento" } })

    const { data: client } = useQuery({
        queryKey: KEYS.client.getAll(),
        queryFn: getClients,
        select: data => data.clients.find(client => client.id === form.watch("clientId")),
    })

    const { data: company } = useQuery({
        queryKey: KEYS.company.getAll(),
        queryFn: getCompanies,
        select: data => data.companies[0]
    })

    const data = form.watch()

    const sales = data.sales?.flatMap((sale) => sale.productsOnSale).map((productOnSale) => ({
        name: productOnSale.product.name,
        qtd: productOnSale.quantity,
        value: productOnSale.price,
    })) ?? []

    const productsInWork = (data.works || []).flatMap(work => (work.sales || [])).flatMap(sale => (sale.productsOnSale || [])).map((productOnSale) => ({
        name: productOnSale.product.name,
        qtd: productOnSale.quantity,
        value: productOnSale.price,
    })) ?? []

    const otherValuesInWork = (data.works || []).flatMap(work => (work.otherValues || [])).map(otherValue => ({
        name: otherValue.name,
        value: otherValue.price,
        qtd: 1,
    }))
    const otherValuesInOrder = (data.otherValues || []).map(otherValue => ({
        name: otherValue.name,
        value: otherValue.price,
        qtd: 1,
    }))

    const itens = productsInWork.concat(sales)
    const otherValues = otherValuesInWork.concat(otherValuesInOrder)
    const discount = { value: (1 - data.discount) * data.total, percent: data.discount * 100 }
    const fileName = client ? `${data.title || "Ordem de serviço"} [${client.name}] at.pdf` : "Ordem de Serviço at.pdf"

    if (!client || !company) return null

    return (
        <div className="flex flex-col gap-1">
            <FormField
                name="type"
                control={control}
                render={({ field }) => (
                    <FormItem>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Selecione o tipo" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Orçamento">Orçamento</SelectItem>
                                <SelectItem value="Manutenção">Manutenção</SelectItem>
                                <SelectItem value="Manutenção/Venda">Manutenção/Venda</SelectItem>
                                <SelectItem value="Venda">Venda</SelectItem>
                            </SelectContent>
                        </Select>
                    </FormItem>
                )}
            />


            <PDFDownloadLink
                fileName={fileName}
                document={
                    <Nf
                        client={{
                            id: client.id,
                            cnpj: "000.000.000-00",
                            name: client.name,
                            property: client.property,
                            state: "MT",
                            town: client.properties.city || "Desconhecido",
                        }}
                        emitter={{
                            cnpj: company.cnpj,
                            name: "Fieldlink",
                        }}
                        otherValues={otherValues}
                        itens={itens}
                        discount={discount}
                        type={watch('type')}
                    />
                }
            >
                {({ loading }) => (
                    <Button
                        disabled={loading}
                        className="btn btn-outline w-full"
                    >
                        {loading ? "Gerando PDF..." : "Gerar PDF"}
                    </Button>
                )}
            </PDFDownloadLink >
        </div>
    )
}

export { GeneratePDFInOrder }
