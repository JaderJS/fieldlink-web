import { UpsertOneEquipmentInSiteSchema } from "@/components/equipments/control/upsert.equipment.site"
import { UpsertOneEquipmentSchema } from "@/components/equipments/upsert.equipment"
import { api } from "@/core/api"


interface responseGetAllEquipments {
    equipments: {
        _id: string
        model: string
        profileUrl: string
        manufacturer: string
        type: 'mobile' | 'portable' | 'repeater'
    }[]
}

const getAllModelEquipments = async () => {
    const resp = await api.get<responseGetAllEquipments>(`/equipment/search`)
    return resp.data.equipments
}

const createOneEquipment = async (body: UpsertOneEquipmentSchema) => {
    const resp = await api.post(`/equipment`, body)
    return resp.data
}

const associateEquipmentInSite = async (body: UpsertOneEquipmentInSiteSchema) => {
    const resp = await api.put(`/equipment/in-site`, body)
    return resp.data
}

const deleteOneEquipment = async ({ property_id, equipment_id }: { property_id: string, equipment_id: string }) => {
    const resp = await api.delete(`/equipment/${equipment_id}/property/${property_id}`)
    return resp.data
}

export { getAllModelEquipments, createOneEquipment, associateEquipmentInSite,deleteOneEquipment }