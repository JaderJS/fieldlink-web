import { NextRequest, NextResponse } from "next/server";

async function proxy(req: NextRequest, params: Promise<{ path: string[] }>) {
    const { path } = await params

    const baseUrl = (process.env.BACKEND_URL ?? "")?.replace(/\/$/, "")
    const query = req.nextUrl.search || ""
    const url = `${baseUrl}/${path.join("/")}${query}`

    const hasBody = !["GET", "HEAD"].includes(req.method)

    const headers = new Headers()

    req.headers.forEach((value, key) => {
        if (!['host', 'content-length'].includes(key)) {
            headers.set(key, value)
        }
    })

    const body = hasBody ? { body: req.body, duplex: "half" } : {}

    const fetchBack = await fetch(url, {
        method: req.method,
        headers,
        ...{ ...body }
    })

    const response = new NextResponse(fetchBack.body, {
        status: fetchBack.status
    })

    fetchBack.headers.forEach((value, key) => {
        if (key.toLocaleLowerCase() === 'set-cookie') {
            response.headers.append("set-cookie", value)
        } else {
            response.headers.set(key, value)
        }
    })

    return response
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

export async function DELETE(
    req: NextRequest,
    ctx: { params: Promise<{ path: string[] }> }
) {
    return proxy(req, ctx.params)
}