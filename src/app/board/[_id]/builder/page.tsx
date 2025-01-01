import { KanbanBuilder } from "@/components/kanban/builder/builder";

export default function Page({ params }: { params: { _id: string } }) {
    return (
        <>
            <KanbanBuilder boardId={params._id} />
        </>
    )
}