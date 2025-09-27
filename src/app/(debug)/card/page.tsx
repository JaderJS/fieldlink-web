import { DebugCustomCard } from "@/features/card/components/debug";
import { Suspense } from "react";

export default async function PageCardDebug() {
    return (
        <>
            <Suspense fallback={<div>Carregando...</div>}>
                <DebugCustomCard />
            </Suspense>
        </>
    )
}