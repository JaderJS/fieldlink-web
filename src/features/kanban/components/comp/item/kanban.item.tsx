import { Card } from "@/components/ui/card"
import { useKanban } from "@/features/kanban/hooks/kanban.hook"
import { IKanbanItemBase } from "@/features/kanban/providers/kanban.provider"
import { cn } from "@/lib/utils"
import { useSortable } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { Grab, GripVertical } from "lucide-react"
import { ReactNode } from "react"

export type KanbanItemProps<T extends IKanbanItemBase = IKanbanItemBase> = T & {
    name: string
    children?: ReactNode
    className?: string
}

export const KanbanItem = <T extends IKanbanItemBase = IKanbanItemBase>({
    id,
    name,
    children,
    className,
}: KanbanItemProps<T>) => {
    const { attributes, listeners, setNodeRef, transition, transform, isDragging } = useSortable({ id })

    const style = {
        transition,
        transform: CSS.Transform.toString(transform),
    }

    return (
        <>
            <div
                ref={setNodeRef}
                style={style}
            >
                <Card
                    className={cn(
                        'gap-4 rounded-md p-3 shadow-sm flex justify-between',
                        className
                    )}
                >
                    <div className="flex flex-col items-center">
                        {children ?? <p className="m-0 font-medium text-sm">{name}</p>}
                    </div>
                    <div
                        {...attributes}
                        {...listeners}
                        className={cn("cursor-grab", isDragging && 'pointer-events-none cursor-grabbing opacity-30',)}
                    >
                        <GripVertical className="w-5" />
                    </div>
                </Card>
            </div>
        </>
    )
}