'use client'

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactNode, useState } from "react"
import { Toaster } from "@/components/ui/sonner"
import { ThemeProvider } from "@/components/global/theme.global"
import { NavBar } from "@/components/global/navbar"
import { checkIsPublicRoute } from "@/functions/utils"
import { usePathname } from "next/navigation"
import { AuthProvider } from "./auth"
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { SidebarComponent } from "@/components/global/sidebar"


export default function Provider({ children }: { children: ReactNode }) {
    const [queryClient] = useState(() => new QueryClient())
    const pathname = usePathname()
    const isPublic = checkIsPublicRoute(pathname)

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider
                attribute="class"
                defaultTheme="system"
                enableSystem
                disableTransitionOnChange
            >
                <AuthProvider>
                    <Toaster />
                    <div className="h-screen w-full flex flex-col">
                        <SidebarProvider>
                            {!isPublic && <SidebarComponent />}
                            <SidebarTrigger />
                            {children}
                        </SidebarProvider>
                    </div>
                </AuthProvider>
            </ThemeProvider>
        </QueryClientProvider>
    )
}