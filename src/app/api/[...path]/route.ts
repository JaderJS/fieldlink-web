// src/app/api/[...path]/route.ts
import { NextRequest, NextResponse } from "next/server";

const HOP_BY_HOP = new Set([
    "connection",
    "keep-alive",
    "proxy-authenticate",
    "proxy-authorization",
    "te",
    "trailer",
    "transfer-encoding",
    "upgrade",
    "host",
    "content-length",
]);

async function proxy(req: NextRequest, params: Promise<{ path: string[] }>) {
    const { path } = await params;
    const base = (process.env.BACKEND_URL ?? "").replace(/\/$/, "");
    if (!base) {
        return new NextResponse("BACKEND_URL not configured", { status: 500 });
    }

    const query = req.nextUrl.search || "";
    const url = `${base}/${path.join("/")}${query}`;

    // build headers: copy all request headers EXCETO hop-by-hop ones
    const headers = new Headers();
    for (const [key, value] of req.headers) {
        const lk = key.toLowerCase();
        if (!HOP_BY_HOP.has(lk) && value != null) {
            headers.set(key, value);
        }
    }

    // prefer explicit cookie/authorization forwarding if present (keeps behavior predictable)
    const cookie = req.headers.get("cookie");
    if (cookie) headers.set("cookie", cookie);
    const auth = req.headers.get("authorization");
    if (auth) headers.set("authorization", auth);

    // read body in a runtime-compatible way (works for text and binary)
    let body: ArrayBuffer | undefined = undefined;
    if (!["GET", "HEAD"].includes(req.method)) {
        // arrayBuffer works for binary (file uploads) and text
        body = await req.arrayBuffer();
    }

    try {
        const backendRes = await fetch(url, {
            method: req.method,
            headers,
            // If body is undefined, fetch won't send a body
            body: body ? body : undefined,
        });

        const res = new NextResponse(backendRes.body, {
            status: backendRes.status,
        });

        // copy response headers, skip hop-by-hop
        for (const [key, value] of backendRes.headers) {
            const lk = key.toLowerCase();
            if (lk === "set-cookie") {
                // may be multiple; append preserves multiple cookies
                res.headers.append("set-cookie", value);
            } else if (!HOP_BY_HOP.has(lk)) {
                res.headers.set(key, value);
            }
        }

        return res;
    } catch (err) {
        // fetch failure -> return 502 with short message (não vazar stack em prod)
        return new NextResponse("Bad gateway (proxy fetch failed)", { status: 502 });
    }
}

export async function GET(
    req: NextRequest,
    ctx: { params: Promise<{ path: string[] }> }
) {
    return proxy(req, ctx.params);
}
export async function POST(
    req: NextRequest,
    ctx: { params: Promise<{ path: string[] }> }
) {
    return proxy(req, ctx.params);
}
export async function DELETE(
    req: NextRequest,
    ctx: { params: Promise<{ path: string[] }> }
) {
    return proxy(req, ctx.params);
}
