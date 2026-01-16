import { NextRequest, NextResponse } from "next/server";

/**
 * Headers que NÃO podem ser repassados (RFC 2616 / fetch)
 */
const HOP_BY_HOP_HEADERS = new Set([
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

async function proxy(
    req: NextRequest,
    params: Promise<{ path: string[] }>
) {
    const { path } = await params;

    const baseUrl = (process.env.BACKEND_URL ?? "").replace(/\/$/, "");
    if (!baseUrl) {
        return new NextResponse("BACKEND_URL not set", { status: 500 });
    }

    const query = req.nextUrl.search || "";
    const url = `${baseUrl}/${path.join("/")}${query}`;

    /**
     * Copia headers válidos
     */
    const headers = new Headers();
    for (const [key, value] of req.headers) {
        const lower = key.toLowerCase();
        if (!HOP_BY_HOP_HEADERS.has(lower)) {
            headers.set(key, value);
        }
    }

    // garante auth/cookie
    const cookie = req.headers.get("cookie");
    if (cookie) headers.set("cookie", cookie);

    const authorization = req.headers.get("authorization");
    if (authorization) headers.set("authorization", authorization);

    /**
     * Body seguro (texto ou binário)
     */
    let body: ArrayBuffer | undefined = undefined;
    if (!["GET", "HEAD"].includes(req.method)) {
        body = await req.arrayBuffer();
    }

    let backendRes: Response;

    try {
        backendRes = await fetch(url, {
            method: req.method,
            headers,
            body,
        });
    } catch (err) {
        return new NextResponse("Bad gateway (fetch failed)", { status: 502 });
    }

    /**
     * Nunca devolve stream cru pra JSON/text
     */
    const contentType = backendRes.headers.get("content-type") ?? "";
    let responseBody: BodyInit | null = null;

    if (
        contentType.includes("application/json") ||
        contentType.startsWith("text/")
    ) {
        responseBody = await backendRes.text();
    } else {
        // binário, download, upload
        responseBody = backendRes.body;
    }

    const res = new NextResponse(responseBody, {
        status: backendRes.status,
    });

    /**
     * Copia headers da resposta
     */
    backendRes.headers.forEach((value, key) => {
        const lower = key.toLowerCase();
        if (lower === "set-cookie") {
            res.headers.append("set-cookie", value);
        } else if (!HOP_BY_HOP_HEADERS.has(lower)) {
            res.headers.set(key, value);
        }
    });

    return res;
}

/**
 * Métodos suportados
 */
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

export async function PUT(
    req: NextRequest,
    ctx: { params: Promise<{ path: string[] }> }
) {
    return proxy(req, ctx.params);
}

export async function PATCH(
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
