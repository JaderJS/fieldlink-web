'use client'
import { Editor } from "@/components/editor/editor";
import { KanbanForms } from "@/components/kanban/form/forms";

export default function Card() {

    return (
        <>
        <div className="p-12">

            {/* <KanbanForms /> */}
            <Editor onChange={console.log}/>
        </div>
        </>
    )
}