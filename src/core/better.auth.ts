import { createAuthClient } from "better-auth/client"
import { nextCookies } from "better-auth/next-js"

const isServer = typeof window === "undefined"

export const auth = createAuthClient({
    baseURL: isServer
        ? process.env.NEXT_INTERNAL_BACKEND_URL + "/api"
        : "/api",
    plugins: [nextCookies()],
})
