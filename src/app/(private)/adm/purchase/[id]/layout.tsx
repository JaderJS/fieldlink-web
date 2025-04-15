import { LockOverlay } from "@/components/service/overlay"
import { TouchProvider } from "@/providers/touch"

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <TouchProvider>
            {children}
        </TouchProvider>
    )
}