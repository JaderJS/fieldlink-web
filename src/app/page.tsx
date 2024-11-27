import { UpsertGroups } from "@/components/groups/upsert.groups";
import { FindManyProperties } from "@/components/properties/findmany.properties"

export default function Home() {

  return (
    <main className="flex-1 flex flex-wrap gap-12 p-3">
      <FindManyProperties />
      {/* <div className="w-24 h-24 bg-blue-500 text-white flex items-center justify-center">1</div>
      <div className="w-96 h-24 bg-blue-500 text-white flex items-center justify-center">2</div>
      <div className="w-96 h-24 bg-blue-500 text-white flex items-center justify-center">3</div>
      <div className="w-[900px] h-24 bg-blue-500 text-white flex items-center justify-center">4</div> */}
    </main>
  )
}
