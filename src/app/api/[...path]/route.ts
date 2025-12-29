// app/api/[...path]/route.ts
import { NextRequest, NextResponse } from "next/server"

export async function GET(
    req: NextRequest,
    context: { params: Promise<{ path: string[] }> }
) {
    const { path } = await context.params
    const url = `${process.env.BACKEND_URL}/${path.join("/")}`

    const res = await fetch(url, {
        method: req.method,
        headers: {
            cookie: req.headers.get("cookie") ?? "",
            authorization: req.headers.get("authorization") ?? "",
        },
        credentials: "include"
    })

    return new NextResponse(res.body, {
        status: res.status,
        headers: res.headers,
    })
}
