import { QUERY_KEY } from "@/core/keys"
import { deleteService, getServices, Service } from "@/functions/services"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Button } from "../ui/button"
import Link from "next/link"
import { Grab, Grip, GripVertical, Plus, Trash, Wrench } from "lucide-react"
import { closestCorners, DndContext, DragOverlay, KeyboardSensor, PointerSensor, UniqueIdentifier, useDroppable, useSensor, useSensors } from "@dnd-kit/core"
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { formatToBRL, getColorBgByFirstLetter } from "../utils"
import { cn } from "@/lib/utils"

const STATUS = ['STARTED', 'PENDING', 'FINISHED', 'DROPPED'] as const
const STATUS_LABEL = {
    'STARTED': 'Iniciado',
    'PENDING': 'Pendente',
    'FINISHED': 'Finalizado',
    'DROPPED': 'Excluído'
} as const

const ViewServices = () => {

    const { data, isLoading } = useQuery({ queryKey: [QUERY_KEY.adm.getServices], queryFn: getServices, initialData: { services: [] } })

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor)
    )


    return (
        <div className="h-full flex flex-col justify-center items-start gap-y-6">
            <Button className="w-full" asChild>
                <Link href={`/adm/service/new`}>Criar novo serviço</Link>
            </Button>

            <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
            >
                <div className="w-full grid grid-cols-4 gap-4">
                    {STATUS.map((status) => (
                        <div key={status} className={cn("p-4 border rounded  min-h-[300px]")}>
                            <h2 className="text-lg font-bold text-center mb-4">{STATUS_LABEL[status]}</h2>

                            <SortableContext items={data?.services.filter(s => s.status === status).map(s => s.id)}
                                strategy={verticalListSortingStrategy}>
                                {data?.services
                                    .filter((service) => service.status === status)
                                    .map((service) => (
                                        <DraggableCard key={service.id} service={service} />
                                    ))}
                            </SortableContext>
                        </div>
                    ))}
                </div>

            </DndContext>
            {isLoading && data?.services.length === 0 && <div className="col-span-6">
                <EmptyServices />
            </div>}
        </div>
    )
}


const DraggableCard = ({ service }: { service: Service }) => {

    const queryClient = useQueryClient()

    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
        id: service.id,
    })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    }

    const { mutateAsync: deleteServiceFn } = useMutation({
        mutationFn: deleteService,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: [QUERY_KEY.adm.getServices] })
        }
    })

    return (
        <Card ref={setNodeRef} style={style} {...attributes} className={cn("p-2 mb-2 bg-muted shadow",)}>
            <CardHeader>
                <CardTitle className="flex justify-between items-center gap-2">
                    <span>{service.name}</span>
                    <div {...listeners} className="cursor-grab"><GripVertical /></div>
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

const EmptyServices = () => {
    return (
        <>
            <h3 className="text-center">Parece que não há nenhum serviço, deseja <Link className="underline" href={`/adm/service/new`}>criar</Link> um?</h3>
        </>
    )
}

export { ViewServices }