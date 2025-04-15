'use client'

import { useTouch } from "@/providers/touch"
import { Lock } from "lucide-react"

export const LockOverlay = () => {
    const { unlocked } = useTouch()

    return (
        <>
            {unlocked && (<div className="fixed inset-0 z-50">
                <Lock size={64} />
            </div>)}
        </>
    )
}