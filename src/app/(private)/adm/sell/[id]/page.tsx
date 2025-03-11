import { ViewSell } from "@/components/sell/view.sells";

export default function Page({ params }: { params: { id: number } }) {
    
    return (
        <>
            <ViewSell id={params.id} />
        </>
    )
}