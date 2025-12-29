import { createAuthClient } from "better-auth/client"
import { nextCookies } from "better-auth/next-js"

export const auth = createAuthClient({
    baseURL: `${process.env.BACKEND_URL}/api`,
    plugins: [nextCookies()]
})