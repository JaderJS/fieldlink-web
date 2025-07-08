'use client'

import { useForm, UseFormReturn } from "react-hook-form"
import { DEFAULT, upsertServiceSchema, UpsertServiceSchema } from "./functions"
import { zodResolver } from "@hookform/resolvers/zod"
import { Form, FormControl, FormField, FormItem, FormMessage } from "../ui/form"
import { Input } from "../ui/input"
import { useEffect } from "react"
import { toast } from "sonner"
import { Button } from "../ui/button"
import { FormSelectClient } from "./form/select.client"
import { FormWorks } from "./form/works"
import { FormStatusService } from "./form/status.service"
import { FormInstallments } from "./form/installments"
import { Total, TotalInWork } from "./form/func"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Service, upsertService } from "@/features/transaction/routes/services"
import { QUERY_KEY } from "@/core/keys"
import { useRouter } from "next/navigation"
import { useTouch } from "@/providers/touch"
import { Lock } from "lucide-react"

export interface UpsertServiceBaseProps {
    form: UseFormReturn<UpsertServiceSchema>
}

const UpsertService = ({ service }: { service?: Service }) => {
    const { unlocked } = useTouch()
    const { push } = useRouter()
    const queryClient = useQueryClient()

    const form = useForm<UpsertServiceSchema>({
        resolver: zodResolver(upsertServiceSchema),
        defaultValues: !!service ? {
            id: service.id,
            name: service.name,
            content: service.content,
            status: service.status,
            clientId: service.client.id,
            payment: {
                method: "OTHER",
                total: service.transactions.reduce((sum, { value }) => sum + value, 0),
                transactions: service.transactions.map(({ id, bankId, periodId, value, fromAt }) => ({
                    id,
                    bankId,
                    periodId,
                    fromAt,
                    value
                }))
            },
            works: service.works.map(({ title, content, order, otherValues, startTime, endTime, total }) => ({
                title,
                content,
                hasOrder: !!order,
                total,
                order: !!order ? {
                    id: order?.id,
                    productsOnOrder: order?.productsOnOrder.map(({ productId, price, quantity }) => ({ id: productId, price, quantity })) || [],
                    status: order?.status
                } : undefined,
                otherValues: otherValues,
                schedule: {
                    startDate: startTime,
                    endDate: endTime
                }
            }))
        } : DEFAULT,
        mode: 'onChange'
    })

    const { mutateAsync: upsertServiceFn } = useMutation({
        mutationFn: upsertService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getServices] })
            push(`/adm/service`)
        }
    })

    const submit = async (data: UpsertServiceSchema) => {
        console.log(data)
        upsertServiceFn(data)
    }

    useEffect(() => {
        const errors = form.formState.errors

        if (Object.keys(errors).length === 0) return

        toast.warning(
            <pre>
                {JSON.stringify(form.formState.errors, null, 2)}
            </pre>
        )

    }, [form.formState.errors])

    return (
        <div className="relative p-1 sm:p-6 space-y-6">
            {unlocked && <div className="absolute inset-0 flex flex-col bg-slate-200/60 z-50 justify-center items-center">
                <Lock size={64} />
                <span>Dê um duplo click para poder alterar o conteúdo</span>
            </div>}
            <Form {...form}>
                <FormService form={form} />
                <Button className="w-full" disabled={form.formState.isSubmitting} variant="confirm" onClick={form.handleSubmit(submit)}>Salvar</Button>
            </Form>
        </div>
    )
}

const FormService = ({ form }: { form: UseFormReturn<UpsertServiceSchema> }) => {
    return (
        <>
            <div className="flex flex-wrap justify-between gap-6">
                <div className="flex-1 w-full bg-muted rounded-lg flex flex-col p-6 justify-center items-center">
                    <Total form={form} />
                    <span className="text-muted-foreground text-sm text-nowrap">Valor sugerido</span>
                </div>
                <div className="flex-auto min-w-[480px] bg-muted rounded-lg p-6">
                    <FormInstallments form={form} />
                </div>
            </div>
            <FormField
                name="name"
                control={form.control}
                render={({ field }) => (
                    <FormItem>
                        <FormControl>
                            <Input {...field} placeholder="Nome para o serviço/venda" />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
            <div className="flex gap-x-6">
                <FormStatusService form={form} />
                <FormSelectClient form={form} />
            </div>
            <FormWorks form={form} />
        </>
    )
}

export { UpsertService }