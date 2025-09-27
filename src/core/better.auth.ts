import { createAuthClient } from "better-auth/client"
import { nextCookies } from "better-auth/next-js"

export const auth = createAuthClient({
    baseURL: process.env.NEXT_PUBLIC_URL_BACK_END,
    plugins: [nextCookies()]
})