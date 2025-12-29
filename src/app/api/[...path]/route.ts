// src/app/api/[...path]/route.ts
import { NextRequest, NextResponse } from "next/server"

async function proxy(
    req: NextRequest,
    params: Promise<{ path: string[] }>
) {
    const { path } = await params
    const url = `${process.env.BACKEND_URL}/${path.join("/")}`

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

    const setCookie = backendRes.headers.get("set-cookie")
    if (setCookie) {
        res.headers.append("set-cookie", setCookie)
    }

    return res
}

// 👇 exports válidos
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

export async function PUT(
    req: NextRequest,
    ctx: { params: Promise<{ path: string[] }> }
) {
    return proxy(req, ctx.params)
}

export async function DELETE(
    req: NextRequest,
    ctx: { params: Promise<{ path: string[] }> }
) {
    return proxy(req, ctx.params)
}
