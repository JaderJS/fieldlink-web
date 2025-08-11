import { KEYS } from "@/core/keys"
import { useQuery } from "@tanstack/react-query"
import { getClients } from "../service/crud"

export const ViewClients = () => {

    const { data } = useQuery({
        queryKey: KEYS.client.getAll(),
        queryFn: getClients
    })

    return (
        <></>
    )
}