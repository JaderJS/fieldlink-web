'use client'

import MapCaller from "@/components/maps"
import { InsertOneSite } from "@/components/sites/insertone.site"
import { ViewMoreSite } from "@/components/sites/viewmore.site"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getProperty } from "@/functions/properties"
import { getSitesByLocation } from "@/functions/sites"
import { useQuery } from "@tanstack/react-query"
import { MoreHorizontal, Plus } from "lucide-react"

export default function Property({ params }: { params: { _id: string } }) {

    const { data: property, isLoading, isSuccess, refetch: refetchPropertyFn } = useQuery({ queryKey: ['property', params._id], queryFn: () => getProperty(params._id) })
    const sites = property?.property.sites

    return (
        <main className="h-screen flex flex-col items-center p-12 gap-y-3 overflow-y-auto">
            <h5 className="text-6xl font-bold antialiased">{property?.property.name}</h5>
            <p className="text-2xl font-semibold antialiased">{property?.property.manager}</p>
            <div className="flex flex-wrap w-full gap-6">

                <div className="flex-1 p-3 border  rounded-lg">
                    {!!property?.property && <>
                        {property.property.sites?.length === 0 && <p className="text-muted-foreground text-center p-3">A propriedade não tem nenhum site cadastrado ainda :(</p>}
                        <InsertOneSite property_id={property?.property._id} onSave={() => refetchPropertyFn()}>
                            <Button className="w-full"><Plus /></Button>
                        </InsertOneSite>
                    </>}
                    {property?.property.sites?.length !== 0 && <Table className="h-full">
                        <TableCaption>Lista de sites</TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>#</TableHead>
                                <TableHead>RX</TableHead>
                                <TableHead>TX</TableHead>
                                <TableHead>Tipo</TableHead>
                                <TableHead>Mais</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {sites?.map((site, index) => (
                                <TableRow key={site._id}>
                                    <TableCell>{index + 1}</TableCell>
                                    <TableCell>{site.frequency.rx / 1E6}MHz</TableCell>
                                    <TableCell>{site.frequency.tx / 1E6}MHz</TableCell>
                                    {!!site.system?.analog && <TableCell><Badge className="bg-fieldlink-secondary">Analógica</Badge></TableCell>}
                                    {!!site.system?.digital && <TableCell><Badge className="bg-fieldlink">Digital</Badge></TableCell>}
                                    <TableCell>
                                        <ViewMoreSite site={site} property_id={params._id}>
                                            <Button variant="ghost" size="icon"><MoreHorizontal /></Button>
                                        </ViewMoreSite>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>}
                </div>
                {!!sites && <MapCaller sites={sites} />}

            </div>


        </main>
    )
}