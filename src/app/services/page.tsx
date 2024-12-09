import { UpsertService } from "@/components/services/upsert.services";

export default function Services() {
    return (
        <main className="flex-1 pr-6">
            <header className="h-20 pt-10">
                <p className="text-sm text-muted-foreground">fieldlink {">"} service {">"} ...</p>
            </header>
            <UpsertService />
        </main>
    )
}