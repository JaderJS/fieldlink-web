'use client'

import { Editor } from "@/features/editor"
import { useMutation, useQuery } from "@tanstack/react-query";
import { KEYS } from "@/core/keys";
import { getDocByCuid, upsertDoc } from "../services/crud";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Doc } from "../services/types";
import { toast } from "sonner";

export const UpsertDoc = ({ doc }: { doc: Doc }) => {

    const { data } = useQuery({
        queryKey: KEYS.doc.getById(doc.cuid),
        queryFn: () => getDocByCuid(doc.cuid),
        initialData: doc
    })

    const [title, setTitle] = useState(doc?.title)

    const { mutateAsync: upsertDocFn } = useMutation({
        mutationFn: upsertDoc,
    })

    const handleSave = (content: string) => {
        upsertDocFn({ ...doc, title, content })
        toast.success("Salvando documento...")
    }

    const handleTitleChange = () => {
        upsertDocFn({ ...doc, title })
    }

    return (
        <div className="">
            <Input
                className="text-xl border-none focus:outline-hidden focus:ring-0 focus:border-transparent bg-transparent shadow-none focus:shadow-none"
                onBlur={handleTitleChange}
                onChange={(e) => setTitle(e.target.value)}
                value={title}
            />
            {doc && <Editor onCallback={handleSave} content={doc.content} />}
        </div>
    )
}