'use client'

import { Station } from "@/functions/stations";
import { cn } from "@/lib/utils";
import { Badge } from "../ui/badge";
import { ViewEquipments } from "../equipments/view.equipments";
import { ViewGroups } from "../groups/view.groups";
import { Copy, Edit } from "lucide-react";
import { Button } from "../ui/button";
import { useCopyToClipboard } from "usehooks-ts";
import { toast } from "sonner";
import Map from "../maps/map";
import { UpsertChannelSchema } from "./channel/upsert.channel.schema";
import { ViewChannelSchema } from "./channel/view.channel.schema";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { UpsertStation } from "./upsert.station";

const ViewStation = ({ station }: { station: Station }) => {

    const [copiedText, copy] = useCopyToClipboard()

    const handleCopyClipboard = () => {
        copy(JSON.stringify(station, null, 4))
        toast.success('Copiado para a área de transferência')
    }

    const defaultClassName = `bg-muted rounded-lg flex flex-col items-center justify-center`

    return (
        <div className="flex flex-col">
            <div className="flex items-center gap-x-6 p-3">
                <span className="text-4xl font-bold">{station.property.title.toUpperCase()}</span>
                <Badge className={cn(station.isActive ? `bg-emerald-500` : `bg-red-500`,)}>{station.isActive ? 'Online' : 'Offline'}</Badge>
                <DialogUpsertStation station={station} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 p-3">
                <div className={cn(defaultClassName)}>
                    <Map stations={[station]} />
                </div>
                <div className={cn(defaultClassName, ' space-y-3 relative p-6 bg-fieldlink-secondary text-white font-semibold')}>
                    <Button
                        onClick={handleCopyClipboard}
                        className="absolute bottom-2 right-2 text-muted-foreground"
                        variant="ghost"
                    >
                        <Copy />
                    </Button>
                    <span className="text-3xl">RX: {station.rx / 1E6} MHz</span>
                    <span className="text-3xl">TX: {station.tx / 1E6} MHz</span>

                    {!!station.analog &&
                        <div className="flex gap-x-6">
                            <span>silenciador: {station.analog.silent}</span>
                            <span>encoder: {station.analog.encoder}</span>
                            <span>decoder: {station.analog.decoder}</span>
                        </div>
                    }
                    {!!station.digital &&
                        <div className="flex gap-x-6">
                            <span>color code: {station.digital.colorCode}</span>
                            <span>slot: {station.digital.slot}</span>
                        </div>
                    }

                    <span>Equipamentos registrados: {station.equipments.length}</span>
                    <span>Grupos registrados: {station.groups.length}</span>
                </div>
                <div className={cn(defaultClassName, ' space-y-3 relative p-6 ')}>
                    <UpsertChannelSchema />
                    <ViewChannelSchema />
                </div>
                <div className={cn(defaultClassName, 'p-6 bg-transparent border')}>
                    <ViewGroups station={station} />
                </div>
                <div className={cn(defaultClassName, 'lg:col-span-2 grow p-6 bg-transparent')}>
                    <ViewEquipments station={station} equipments={station.equipments} />
                </div>
            </div>
        </div>
    )
}

const DialogUpsertStation = ({ station }: { station: Station }) => {
    return (
        <>
            <Dialog>
                <DialogTrigger asChild>
                    <Button>
                        <Edit />
                    </Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle />
                        <DialogDescription />
                    </DialogHeader>
                    <UpsertStation station={station} />
                </DialogContent>
            </Dialog>
        </>
    )
}

export { ViewStation }