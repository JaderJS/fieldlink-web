import axios, { AxiosError } from "axios"
import { getCookie } from "cookies-next"
import { toast } from "sonner"
import { getCookieServer } from "./next"

export const client = axios.create({ baseURL: process.env.NEXT_PUBLIC_URL_BACK_END ?? 'http://server:3333' })

client.interceptors.request.use(async (config) => {
    const token = getCookie('fieldlink-web') ?? await getCookieServer('fieldlink-web')
    if (!token) {
        return config
    }

    config.headers.Authorization = `Bearer ${token}`
    return config
}, error => {
    return Promise.reject(error)
})

interface ResponseError {
    msg: string
    [k: string]: any
}

client.interceptors.response.use((res) => res, (error: AxiosError<ResponseError>) => {
    const slug = error.response?.data.msg || error.response?.data.message || error.message || "Ops! Algo deu errado"
    if (typeof window !== "undefined") {
        console.error(error.response)
        if (["401", "403"].includes(error.code!)) {
            toast.warning(slug)
            return Promise.reject(error)
        }
        if ([302].includes(error.response?.status!)) {
            const url = error.response?.data.url
            window.location.href = error.response?.data.url
            return Promise.reject(error)
        }
        toast.error(slug)
    }
    return Promise.reject(error)
})
