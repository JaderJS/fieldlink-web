'use client'

import { FieldValues, UseFormReturn } from "react-hook-form"
import { UpsertOrderSchema } from "../../schema/upsert.schema"
import { Nf, PDFDownloadLink } from "@/features/nf"
import { Button } from "@/components/ui/button"
import { useQuery } from "@tanstack/react-query"
import { KEYS } from "@/core/keys"
import { getClients } from "@/features/client/service/crud"
import { getCompanies } from "@/features/adm/services/company.crud"

interface FormProps<T extends FieldValues> {
    form: UseFormReturn<T>
    onAutoSave: (data: T) => void
    className?: string
}

const GeneratePDFInOrder = ({ form }: FormProps<UpsertOrderSchema>) => {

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
    const fileName = client ? `${client.name} - ${data.title || "Ordem de Serviço at"}.pdf` : "Ordem de Serviço at.pdf"

    if (!client || !company) return null

    return (
        <>
            <PDFDownloadLink
                fileName={fileName}
                document={
                    <Nf
                        client={{
                            id: client.id,
                            cnpj: "000.000.000-00",
                            name: client.name,
                            property: client.name,
                            state: "MT",
                            town: client.properties?.[0]?.city || "Unknown",
                        }}
                        emitter={{
                            cnpj: company.cnpj,
                            name: "Fieldlink",
                        }}
                        otherValues={otherValues}
                        itens={itens}
                        discount={discount}
                        type="Orçamento"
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
        </>
    )
}

export { GeneratePDFInOrder }
