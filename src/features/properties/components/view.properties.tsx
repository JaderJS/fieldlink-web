'use client'

import { format, formatDistanceToNow } from "date-fns"
import { useProperties } from "../hooks/use.properties"
import { Station } from "@/features/station/types"
import { ptBR } from "date-fns/locale"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface ViewPropertiesProps {
    filters?: {
        stationId?: number
        clientId?: number
    }
}

export const ViewProperties = ({ filters }: ViewPropertiesProps) => {

    const { data: properties } = useProperties({ filters })

    return (
        <>
            <div className="grid">
                {properties?.map((property) => {
                    const stationsCount = property.stations.length
                    const activeCount = property.stations.filter((s) => s.isActive).length
                    const avgFreq = property.stations.length
                        ? Math.round(property.stations.reduce((acc, s) => acc + s.rx, 0) / property.stations.length)
                        : null


                    const updatedAtAbs = format(new Date(property.updateAt), "dd/MM/yyyy HH:mm")
                    const updatedAtRel = formatDistanceToNow(new Date(property.updateAt), { addSuffix: true, locale: ptBR })

                    return (
                        <article key={property.id} className="p-4 border rounded-lg shadow-sm bg-white">
                            <header className="flex items-start justify-between gap-4">
                                <div>
                                    <h3 className="text-md font-semibold">{property.title}</h3>
                                    <div className="text-sm text-muted-foreground">{property.city}</div>
                                    <div className="mt-2 text-xs text-muted-foreground">Criada: {format(new Date(), 'dd/MM/yyyy')}</div>
                                </div>


                                <div className="text-right">
                                    <div className="text-sm">Estação(s): <span className="font-medium">{stationsCount}</span></div>
                                    <div className="text-sm">Ativas: <span className="font-medium">{activeCount}</span></div>
                                    {avgFreq !== null && <div className="text-sm">Freq. media <span className="font-medium">{avgFreq / 1E6} MHz</span></div>}
                                </div>
                            </header>


                            <main className="mt-4 space-y-3">
                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <div>Atualizado: {updatedAtRel}</div>
                                    <div title={updatedAtAbs}>{updatedAtAbs}</div>
                                </div>


                                <details className="group">
                                    <summary className="cursor-pointer p-2 rounded-md bg-gray-50 hover:bg-gray-100">Ver estações</summary>
                                    <div className="mt-2 space-y-2">
                                        {property.stations.map((s) => (
                                            <StationItem key={s.id} station={s} />
                                        ))}
                                    </div>
                                </details>
                            </main>


                            <footer className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                                <div>ClientId: {property.clientId}</div>
                                <div className="text-right">ID: {property.id}</div>
                            </footer>
                        </article>
                    )
                })}
            </div>
        </>
    )
}

const StationItem = ({ station }: { station: Station }) => {
    const coords = station.latitude && station.longitude ? `${station.latitude.toFixed(6)}, ${station.longitude.toFixed(6)}` : '—'
    const updatedRelative = formatDistanceToNow(new Date(station.updateAt), { addSuffix: true, locale: ptBR })

    return (
        <div className="flex items-center justify-between gap-4 border p-0 rounded-md group">
            <Button
                asChild
                className="self-start h-full rounded-r-none opacity-0 max-w-0 overflow-hidden transition-all duration-200 ease-out group-hover:opacity-100 group-hover:max-w-xs group-hover:px-3 group-hover:mr-2 group-hover:rounded-l-2"
            >
                <Link href={`#`}>Ver mais</Link>
            </Button>
            <div className="flex items-start gap-3">
                <div>
                    <div className="text-sm font-medium flex-nowrap">RX {station.rx / 1E6} MHz · TX {station.tx / 1E6} MHz</div>
                    <div className="text-xs text-muted-foreground">Coords: {coords}</div>
                </div>
            </div>


            <div className="flex items-center gap-3 p-1">
                <div className="text-xs text-muted-foreground">{updatedRelative}</div>
                <StatusPill active={station.isActive} />
                {station.latitude && station.longitude ? (
                    <a
                        className="text-xs underline"
                        target="_blank"
                        rel="noreferrer"
                        href={`https://www.google.com/maps/search/?api=1&query=${station.latitude},${station.longitude}`}
                    >
                        Ver mapa
                    </a>
                ) : null}
            </div>
        </div>
    )
}

const StatusPill = ({ active }: { active: boolean }) => (
    <span className={`inline-flex items-center gap-2 px-2 py-0.5 text-xs font-medium rounded-full ${active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
        <span className={`h-2.5 w-2.5 rounded-full ${active ? 'bg-emerald-600' : 'bg-rose-600'}`} />
        {active ? 'Ativa' : 'Inativa'}
    </span>
)