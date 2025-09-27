import { api } from "@/core/api"
import { Property } from "../types"
import { QueryFunctionContext } from "@tanstack/react-query"
import { KEYS } from "@/core/keys"

const getProperties = async (ctx: QueryFunctionContext<ReturnType<typeof KEYS.property.getAll>>) => {
    const { data } = await api.get<{ properties: Property[] }>(`/properties`, { params: ctx.queryKey[1] })
    return data
}

export {
    getProperties
}