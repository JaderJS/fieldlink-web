import { ViewEquipmentsInSite } from "@/components/equipments/control/view.equipments"
import { FindManyEquipments } from "@/components/equipments/findmany.equipments"
import { FindManyProperties } from "@/components/properties/findmany.properties"
import { ViewProperties } from "@/components/properties/view.properties"

export default function Home() {

  return (
    <main className="flex-1 flex flex-wrap gap-12 p-3">
      {/* <FindManyProperties /> */}
      <FindManyEquipments/>
      <ViewProperties/>
    </main>
  )
}
