'use client'

import { useEffect } from "react"

function ErrorPage({ error }: { error: Error }) {

    useEffect(() => {
        console.log(error)
    }, [error])

    return (
        <div className="flex-1 flex flex-col items-center justify-center w-full h-full">
            Error page
        </div>
    )
}
export default ErrorPage