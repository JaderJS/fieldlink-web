'use client'

import { KEYS } from "@/core/keys"
import { getDocs } from "../services/crud"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { CreateNewDoc } from "./create.doc"

export const ViewDocInList = () => {

    const { data: docs } = useQuery({
        queryKey: KEYS.doc.getAll(),
        queryFn: getDocs
    })

    return (
        <>
            <CreateNewDoc />
            {docs?.docs.map((doc) => (
                <Button asChild key={doc.cuid} variant="link">
                    <Link href={`/doc/${doc.cuid}`}>
                        {doc.title}
                    </Link>
                </Button>
            ))}
            {docs?.docs.length === 0 && (
                <Link href={`/doc/new`} className="text-muted-foreground">
                    No documents found. Please create a new document.
                </Link>
            )}
        </>
    )
}