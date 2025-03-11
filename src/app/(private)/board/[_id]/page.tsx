
import { ViewBoard } from "@/components/kanban/board/view.board"
import { ViewColumn } from "@/components/kanban/column/view.column"
import { QUERY_KEY } from "@/core/keys"
import { getDatabase } from "@/functions/kanban"
import { useQuery } from "@tanstack/react-query"

export default function Page({ params }: { params: { _id: string } }) {

    return (
        <>
            <ViewBoard boardId={params._id} />
        </>
    )
}