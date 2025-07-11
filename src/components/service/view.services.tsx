'use client'

import { QUERY_KEY } from "@/core/keys"
import { deleteService, getServices, Service } from "@/features/transaction/routes/services"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import Link from "next/link"
import { Coins, Eye, Grab, Grip, GripVertical, Loader2, MoreVertical, Plus, PlusIcon, Trash, Wrench } from "lucide-react"
import { closestCorners, DndContext, DragOverlay, KeyboardSensor, PointerSensor, UniqueIdentifier, useDroppable, useSensor, useSensors } from "@dnd-kit/core"
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { formatToBRL, getColorBgByFirstLetter } from "../utils"
import { cn } from "@/lib/utils"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { useAuth } from "@/providers/auth"
import { ptBR } from "date-fns/locale"
import { formatDistanceToNow } from "date-fns"
import { useState } from "react"

const STATUS_LABEL = {
    'STARTED': 'Iniciado',
    'PENDING': 'Pendente',
    'FINISHED': 'Finalizado',
    'BILLED': 'Faturado',
    'DROPPED': 'Excluído',
} as const

const ViewServices = () => {

    const { hasPermission, user } = useAuth()
    const queryClient = useQueryClient()
    const [statusVisible, setVisibleStatus] = useState(false)
    const { data: services, isFetching } = useQuery({
        queryKey: [QUERY_KEY.adm.getServices],
        queryFn: getServices,
        select: data => data.services,
    })

    const { mutateAsync: deleteServiceFn } = useMutation({
        mutationFn: deleteService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getServices] })
        }
    })

    const handleSafeDelete = (serviceId: number) => {
        if (confirm("Tem certeza que deseja excluir este serviço? Esta ação não pode ser desfeita.")) {
            deleteServiceFn(serviceId)
        }
    }
    const hasSafeDelete = !!user && hasPermission(user, 'services', 'delete')

    return (
        <main className="flex flex-col">
            <div className="flex justify-between items-center p-1">
                {!!user && hasPermission(user, 'services', 'create') && <Button className="w-full" variant="link" asChild><Link href={`/adm/service/new`}>Novo serviço</Link></Button>}
                {!!user && hasPermission(user, 'services', 'viewDropped') &&
                    <Button
                        onClick={() => setVisibleStatus(!statusVisible)}
                        className="self-end"
                        size="icon"
                        variant="ghost"
                    >
                        <Eye />
                    </Button>
                }
            </div>
            <div className={cn(`grid gap-2 lg:p-3`, statusVisible ? "grid-cols-5" : "grid-cols-4")}>
                {services?.filter(({ name }) => name !== 'DROPPED' || statusVisible)?.map(({ name, services }) => (
                    <>
                        <div key={name} className="bg-muted rounded-lg flex flex-col p-4 gap-4">
                            <p className="text-xl">{STATUS_LABEL[name as keyof typeof STATUS_LABEL]}</p>
                            {services?.map((service) => (
                                <Card key={service.id}>
                                    <CardHeader className="flex flex-row justify-between items-center">
                                        <CardTitle>{service.client.name}</CardTitle>
                                        {hasSafeDelete && <Button onClick={() => handleSafeDelete(service.id)} variant="destructive" size="icon"><Trash /></Button>}
                                    </CardHeader>
                                    <CardContent className="flex flex-col">
                                        <div className="flex gap-x-3">
                                            <span>{formatToBRL(service.transactions.reduce((acc, { value }) => acc + value, 0))}</span>
                                            {service.isPayBeenCompleted && <Coins className="text-yellow-500" />}
                                        </div>
                                        <Button asChild variant="link">
                                            <Link href={`/adm/service/${service.id}`}>Ver mais</Link>
                                        </Button>
                                    </CardContent>
                                    <CardFooter className="flex justify-between text-muted-foreground text-sm">
                                        <span >{service.id}</span>
                                        <span>{formatDistanceToNow(service.startTime, { locale: ptBR })}</span>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    </>
                ))}
            </div>
        </main>

    )

}

// const ViewServices = () => {

//     const { data, isLoading, isFetching } = useQuery({
//         queryKey: [QUERY_KEY.adm.getServices],
//         queryFn: getServices,
//         select: data => data.services,
//         initialData: { services: [] }
//     })

//     const sensors = useSensors(
//         useSensor(PointerSensor),
//         useSensor(KeyboardSensor)
//     )

//     if (isFetching) return <Loader2 className="m-auto text-muted-foreground w-40 h-40 animate-spin" />

//     return (
//         <div className="h-full flex flex-col justify-center items-start gap-y-6 p-6">
//             <Button className="w-full" asChild>
//                 <Link href={`/adm/service/new`}>Criar novo serviço</Link>
//             </Button>

//             <DndContext
//                 sensors={sensors}
//                 collisionDetection={closestCorners}
//             >
//                 <div className="w-full grid grid-cols-4 gap-4">
//                     {STATUS.map((status) => (
//                         <div key={status} className={cn("p-4 border rounded  min-h-[300px]")}>
//                             <h2 className="text-lg font-bold text-center mb-4">{STATUS_LABEL[status]}</h2>

//                             <SortableContext items={data?.filter(s => s.status === status).map(s => s.id)}
//                                 strategy={verticalListSortingStrategy}>
//                                 {data?.filter((service) => service.status === status)
//                                     .map((service) => (
//                                         <DraggableCard key={service.id} service={service} />
//                                     ))}
//                             </SortableContext>
//                         </div>
//                     ))}
//                 </div>

//             </DndContext>
//             {isLoading && data?.length === 0 && <div className="col-span-6">
//                 <EmptyServices />
//             </div>}
//         </div>
//     )
// }


const DraggableCard = ({ service }: { service: Service }) => {

    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
        id: service.id,
    })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    }

    const isBilled = service.transactions.filter(({ billed }) => !billed).length === 0

    return (
        <Card ref={setNodeRef} style={style} {...attributes} className={cn("p-2 mb-2 bg-muted shadow-sm", isBilled && "border-yellow-500")}>
            <CardHeader>
                <CardTitle className="flex justify-between items-center gap-2">
                    <span className="truncate">{service.name}</span>
                    <span>{isBilled && <Coins className="text-yellow-500" />}</span>
                    {/* <div {...listeners} className="cursor-grab"><GripVertical /></div> */}
                    <MoreActions service={service} />
                </CardTitle>
                <CardDescription>{service.client.name}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col">
                <span className="text-yellow-700 font-bold">{formatToBRL(service.transactions?.reduce((acc, { value }) => acc + value, 0) ?? 0)}</span>
                <Button variant="link" className="mt-2 w-full" asChild>
                    <Link href={`/adm/service/${service.id}`}>
                        Ver mais
                    </Link>
                </Button>
            </CardContent>
        </Card>
    )
}

const MoreActions = ({ service }: { service: Service }) => {
    const queryClient = useQueryClient()
    const { hasPermission, user } = useAuth()
    const { mutateAsync: deleteServiceFn } = useMutation({
        mutationFn: deleteService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getServices] })
        }
    })

    if (!user) return null

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon"><MoreVertical /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <DropdownMenuItem
                    disabled={!hasPermission(user, 'services', 'delete')}
                    onClick={() => deleteServiceFn(service.id)}
                >
                    <Trash /> Deletar?
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

const EmptyServices = () => {
    return (
        <>
            <h3 className="text-center">Parece que não há nenhum serviço, deseja <Link className="underline" href={`/adm/service/new`}>criar</Link> um?</h3>
        </>
    )
}

export { ViewServices }