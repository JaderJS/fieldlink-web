import { NextResponse } from "next/server"

export async function GET() {
    return NextResponse.json({
        "BACK_END_URL": process.env.NEXT_PUBLIC_URL_BACK_END,
        "NODE_ENV": process.env.NODE_ENV
    })
}