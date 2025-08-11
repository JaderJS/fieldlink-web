'use client'
import { Button } from "@/components/ui/button"
import { useMutation, useQuery } from "@tanstack/react-query"
import { upsertOrder } from "../services/crud"
import { useRouter } from "next/navigation"
import { DEFAULT } from "../constants/new.order"
import { KEYS } from "@/core/keys"
import { getBanks } from "@/features/adm/services/bank.crud"
import { getPeriods } from "@/features/adm/services/period.crud"

export const CreateOrderBtn = () => {
    const { push } = useRouter()

    const { data: banks } = useQuery({
        queryKey: KEYS.bank.getAll(),
        queryFn: getBanks,
        select: data => data.banks
    })
    const { data: periods } = useQuery({
        queryKey: KEYS.period.getAll(),
        queryFn: getPeriods,
        select: data => data.periods,
    })

    const { mutateAsync: upsertOrderFn } = useMutation({
        mutationFn: upsertOrder,
        onSuccess: ({ order }) => {
            push(`/order/${order.id}`)
        }
    })

    const handleCreate = async () => {
        if (!banks?.length || !periods?.length) {
            return
        }
        upsertOrderFn({ ...DEFAULT, transactions: [{ ...DEFAULT.transactions[0], bankId: banks?.[0]?.id ?? 0, periodId: periods?.[0]?.id ?? 0 }] })
    }

    return (
        <Button onClick={handleCreate}>Criar nova ordem de serviço</Button>
    )
}