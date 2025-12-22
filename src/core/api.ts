import axios, { AxiosError } from "axios"
import { toast } from "sonner"

// const BASE_URL = typeof window !== 'undefined'
//     ? process.env.NEXT_PUBLIC_URL_BACK_END // browser
//     : process.env.NODE_ENV === 'production' ? 'http://back:3333' : process.env.NEXT_PUBLIC_URL_BACK_END

// const URL = process.env.NODE_ENV === "development" ? "http://localhost:3333" : BASE_URL

const BASE_URL = typeof window !== 'undefined' ?
    process.env.NODE_ENV === 'development' ? "http://localhost:3333" : process.env.NEXT_PUBLIC_URL_BACK_END :
    process.env.NEXT_PUBLIC_URL_BACK_END_BRIDGE

console.log("[FRONT] Using api URL:", BASE_URL, "ENV:", process.env.NODE_ENV, "NEXT_PUBLIC_URL_BACK_END:", process.env.NEXT_PUBLIC_URL_BACK_END, "NEXT_PUBLIC_URL_BACK_END_BRIDGE:", process.env.NEXT_PUBLIC_URL_BACK_END_BRIDGE)

export const api = axios.create({ baseURL: BASE_URL, withCredentials: true })

api.interceptors.request.use(async (config) => {
    if (typeof window === "undefined") {
        const { headers } = await import("next/headers")
        config.headers = await headers() as any
    }
    return config
}, error => {
    return Promise.reject(error)
})

interface ResponseError {
    msg: string
    [k: string]: any
}

api.interceptors.response.use((res) => res, (error: AxiosError<ResponseError>) => {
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