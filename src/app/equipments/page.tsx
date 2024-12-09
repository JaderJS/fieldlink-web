import { FindManyEquipments } from "@/components/equipments/findmany.equipments"

export default function Equipments() {
    return (
        <main className="flex-1 flex flex-col p-3 justify-center items-center">
            <header></header>
            <FindManyEquipments />
            <h3>Adicionar novo equipamento</h3>
        </main>
    )
}