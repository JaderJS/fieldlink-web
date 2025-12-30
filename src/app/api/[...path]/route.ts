// src/app/api/[...path]/route.ts
import { NextRequest, NextResponse } from "next/server"

async function proxy(
    req: NextRequest,
    params: Promise<{ path: string[] }>
) {
    const { path } = await params

    const base = (process.env.BACKEND_URL ?? "").replace(/\/$/, "")
    const query = req.nextUrl.search || ""
    const url = `${base}/${path.join("/")}${query}`

    const backendRes = await fetch(url, {
        method: req.method,
        headers: {
            cookie: req.headers.get("cookie") ?? "",
            authorization: req.headers.get("authorization") ?? "",
            "content-type": req.headers.get("content-type") ?? "",
        },
        body: req.method !== "GET" ? await req.text() : undefined,
    })

    const res = new NextResponse(backendRes.body, {
        status: backendRes.status,
    })

    const contentType = backendRes.headers.get("content-type")
    if (contentType) {
        res.headers.set("content-type", contentType)
    }

    const setCookie = backendRes.headers.get("set-cookie")
    if (setCookie) {
        res.headers.append("set-cookie", setCookie)
    }

    return res
}

export async function GET(
    req: NextRequest,
    ctx: { params: Promise<{ path: string[] }> }
) {
    return proxy(req, ctx.params)
}

export async function POST(
    req: NextRequest,
    ctx: { params: Promise<{ path: string[] }> }
) {
    return proxy(req, ctx.params)
}
