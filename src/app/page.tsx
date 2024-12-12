import { ViewProperties } from "@/components/properties/view.properties"
import { Card } from "@/components/ui/card"

export default function Home() {

  return (
    <main className="flex flex-1 flex-col gap-4 p-4">
      <ViewProperties className="w-80 md:w-full lg:w-full" />
    </main >
  )
}
