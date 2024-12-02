'use client'
import { Plus } from "lucide-react"
import { Button } from "../ui/button"
import { UpsertOneEquipment } from "./upsert.equipment"
import { useQuery } from "@tanstack/react-query"
import { getAllModelEquipments } from "@/functions/equipment"

const FindManyEquipments = () => {

    const { data: equipments } = useQuery({ queryKey: ['get-all-equipments'], queryFn: getAllModelEquipments })

    return (
        <>
            <UpsertOneEquipment >
                <Button><Plus /></Button>
            </UpsertOneEquipment>

        </>
    )
}

export { FindManyEquipments }