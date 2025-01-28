import { api } from "@/core/api"
import { UserProps } from "./user"

interface ResponseGetCompany {
    company: {
        id: number
        name: string
        cnpj: string
        createdAt: Date
        updatedAt: Date
        owner: UserProps
    }[]
}

const getCompany = async () => {
    const resp = await api.get<ResponseGetCompany>(`/company`)
    return resp.data
}

export { getCompany }