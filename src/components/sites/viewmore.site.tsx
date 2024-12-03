'use client'

import { Trash } from "lucide-react"
import { Button } from "../ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog"
import { ReactNode, useState } from "react"
import { Site } from "@/functions/properties"
import { Badge } from "../ui/badge"
import { deleteOneSite, getSites, ResponseGetSites } from "@/functions/sites"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"

const ViewMoreSite = ({ site, property_id, children }: { site: Site, property_id: string, children: ReactNode }) => {
    const PROXIMITY = 25E3
    const queryClient = useQueryClient()
    const { data, refetch } = useQuery({ queryKey: ['get-site', { frequency: site.frequency.rx, proximity: PROXIMITY }], queryFn: getSites })
    const { mutateAsync: deleteOneSiteFn } = useMutation({ mutationFn: deleteOneSite })
    const [open, setOpen] = useState(false)

    const handleDeleteSite = () => {
        deleteOneSiteFn({ property_id, site_id: site._id })
        queryClient.invalidateQueries({ queryKey: ['get-site', { frequency: site.frequency.rx, proximity: PROXIMITY }] })
        queryClient.invalidateQueries({ queryKey: ['property', property_id] })
        refetch()
    }

    return (
        <>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    {children}
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="text-2xl">Site</DialogTitle>
                        <DialogDescription>Detalhes do site</DialogDescription>
                    </DialogHeader>
                    <div className="flex justify-around">
                        <div>
                            <h3 className="text-xl font-semibold">TX</h3>
                            <span>{site.frequency.tx / 1E6} MHz</span>
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold">RX</h3>
                            <span>{site.frequency.rx / 1E6} MHz</span>
                        </div>
                    </div>
                    <div className="flex justify-around space-x-6">
                        {!!site.system?.analog && <>
                            <Badge className="w-full">{site.system?.analog?.type}</Badge>
                            {site.system.analog.type !== 'CSQ' && <>
                                <div>
                                    <h3 className="text-xl font-semibold">Encoder</h3>
                                    <span>{site.system?.analog?.encoder} Hz</span>
                                </div>
                                <div>
                                    <h3 className="text-xl font-semibold">Decoder</h3>
                                    <span>{site.system?.analog?.decoder} Hz</span>
                                </div>
                            </>}
                        </>}
                    </div>
                    {!!site.system?.digital && <Badge className="bg-fieldlink">Digital</Badge>}
                    {!!site.system?.analog && <Badge className="bg-fieldlink-secondary">Analógico</Badge>}
                    <div className="flex justify-around">
                        <div>
                            <h3 className="text-xl font-semibold">Latitude</h3>
                            <span>{site?.coordinate?.location?.coordinates?.[1]}</span>
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold">Longitude</h3>
                            <span>{site?.coordinate?.location?.coordinates?.[0]}</span>
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold">Cidade</h3>
                            <span>Not implemented</span>
                        </div>
                    </div>

                    {data?.sites.length === 0 && <p>Não existem propriedades proxima dentro de uma faixa de {PROXIMITY / 1000}KHz</p>}

                    {data?.sites.length !== 0 && <ViewSitesAbout sites={data} />}
                    <DialogFooter className="inline-flex items-center">
                        <p className="text-muted-foreground text-sm">{site._id}</p>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-muted-foreground"
                            onClick={() => handleDeleteSite()}
                        >
                            <Trash />
                        </Button>
                    </DialogFooter>


                </DialogContent>
            </Dialog>
        </>
    )
}

const ViewSitesAbout = ({ sites }: { sites?: ResponseGetSites }) => {

    return (
        <>
            {sites?.sites?.map((site, index) => (
                <Link key={index} href={`/dashboard/property/${site.property._id}`} className="text-sm">
                    <div className="flex flex-wrap justify-evenly border rounded-sm p-1">
                        {site.property.name}
                        <p className="text-sm">TX:{site.frequency.tx / 1E6} MHz</p>
                        <p className="text-sm">RX:{site.frequency.rx / 1E6} MHz</p>
                    </div>
                </Link>
            ))}
        </>
    )
}

export { ViewMoreSite }