'use client'
import { Button } from "@/components/ui/button"
import { useMutation } from "@tanstack/react-query"
import { upsertOrder } from "../services/crud"
import { useRouter } from "next/navigation"
import { DEFAULT } from "../constants/new.order"

export const CreateOrderBtn = () => {
    const { push } = useRouter()
    const { mutateAsync: upsertOrderFn } = useMutation({
        mutationFn: upsertOrder,
        onSuccess: ({ order }) => {
            push(`/order/${order.id}`)
        }
    })

    const handleCreate = async () => {
        upsertOrderFn(DEFAULT)
    }

    return (
        <Button onClick={handleCreate}>Criar nova ordem de serviço</Button>
    )
}