import axios, { AxiosError } from "axios"
import { getCookie } from "cookies-next"
import { toast } from "sonner"
import { getCookieServer } from "./next"

export const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_URL_BACK_END ?? 'http://localhost:3333' })

api.interceptors.request.use(async (config) => {
    const token = await getCookieServer('fieldlink-web')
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

api.interceptors.response.use((res) => res, (error: AxiosError<ResponseError>) => {
    const slug = error.response?.data.msg || error.response?.data.message || error.message || "Ops! Algo deu errado"
    console.error(slug)
    return Promise.reject(error)
})