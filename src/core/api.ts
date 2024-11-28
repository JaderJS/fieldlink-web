import axios, { AxiosError } from "axios"
import { getCookie } from "cookies-next"
import { toast } from "sonner"

export const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_URL_BACK_END ?? 'http://192.168.0.141:3333' })

api.interceptors.request.use((config) => {
    const token = getCookie('fieldlink-web')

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
    console.error(error.response)
    if (["401", "403"].includes(error.code!)) {
        toast.warning(slug)
        return Promise.reject(error)
    }
    toast.error(slug)
    return Promise.reject(error)
})