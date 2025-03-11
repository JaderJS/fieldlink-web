import { ViewSells } from "@/components/sell/view.sells";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Page() {

    return (
        <div className="flex flex-col gap-6 p-6">
            <Button asChild className="w-full">
                <Link href={`/adm/sell/new`}>
                    Nova venda
                </Link>
            </Button>
            <ViewSells />
        </div>
    )
}