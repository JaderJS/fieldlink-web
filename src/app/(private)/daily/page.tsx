import { ViewDailies } from "@/components/daily/view.dailies";
import { Daily, getMyDailies } from "@/functions/user";


export default async function Page() {
    const resp = await getMyDailies()

    return (
        <>
            <ViewDailies myDailies={resp.myDailies} />
        </>
    )
}