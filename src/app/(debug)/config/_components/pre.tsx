'use client'


export const ViewEnv = () => {
    return (
        <>
            <pre>{JSON.stringify(process.env, null, 4)}</pre>
        </>
    )
}