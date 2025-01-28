import { api } from "@/core/api"

export interface UserProps {
    email: string
    name: string
    nickname: string
    avatarUrl: string
    role: string
    createdAt: Date
}

export interface BodyRegisterUserProps {
    email: string
    name: string
    nickname: string
    avatarUrl: string
    password: string
}

const registerOneUser = async (body: BodyRegisterUserProps) => {
    const resp = await api.post<UserProps>('/user', body)
    return resp.data
}

interface ResponseGetOneUser {
    user: UserProps
}

const getOneUser = async () => {
    const resp = await api.get<ResponseGetOneUser>('/user')
    return resp.data
}

export { registerOneUser, getOneUser }