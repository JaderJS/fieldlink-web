'use client'

import { ViewEquipmentsInSite } from "@/components/equipments/control/view.equipments"
import { ViewGroups } from "@/components/groups/control/view.groups"
import MapCaller from "@/components/maps"
import { InsertOneSite } from "@/components/sites/insertone.site"
import { ViewSites } from "@/components/sites/view.sites"
import { ViewMoreSite } from "@/components/sites/viewmore.site"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getProperty } from "@/functions/properties"
import { useQuery } from "@tanstack/react-query"
import { Circle, Loader, MoreHorizontal, Plus } from "lucide-react"

export default function Property({ params }: { params: { _id: string } }) {

    const { data: property, isLoading, isSuccess, refetch: refetchPropertyFn } = useQuery({ queryKey: ['property', params._id], queryFn: () => getProperty(params._id) })
    const sites = property?.property.sites

    if (isLoading) {
        return (
            <main className="flex-1 flex flex-col justify-center items-center">
                <Loader className="animate-spin h-18 w-18" />
            </main>
        )
    }

    return (
        <main className="h-screen flex flex-col items-center p-12 gap-y-3">
            <h5 className="text-6xl font-bold antialiased">{property?.property.name}</h5>
            <p className="text-2xl font-semibold antialiased">{property?.property.manager}</p>
            <div className="flex flex-wrap w-full gap-6">

                <div className="flex-0 p-3 border rounded-lg">
                    <ViewSites />
                </div>
                {!!sites && <MapCaller sites={sites} />}
                <Tabs defaultValue="equipments">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="equipments">Equipamentos</TabsTrigger>
                        <TabsTrigger value="groups">Grupos</TabsTrigger>
                    </TabsList>
                    <TabsContent value="equipments">
                        {!!property?.property && <ViewEquipmentsInSite property={property?.property} />}
                    </TabsContent>
                    <TabsContent value="groups">
                        {!!property?.property && <ViewGroups property={property?.property} />}
                    </TabsContent>
                </Tabs>
            </div>


        </main>
    )
}