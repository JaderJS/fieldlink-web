'use client'

import { ReactNode, useState } from "react"
import { Toaster } from "@/components/ui/sonner"
import { ThemeProvider } from "@/components/global/theme.global"
import { checkIsPublicRoute } from "@/functions/utils"
import { usePathname } from "next/navigation"
import { AuthProvider } from "./auth"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { SidebarComponent } from "@/components/global/sidebar"
import { HeaderSidebar } from "@/components/global/header.sidebar"
import { FormBuilderProvider } from "./kanban"
import { getQueryClient } from "@/core/ssr"
import { QueryClientProvider } from "@tanstack/react-query"



export default function Provider({ children }: { children: ReactNode }) {
    // const [queryClient] = useState(() => new QueryClient())
    const queryClient = getQueryClient()
    const pathname = usePathname()
    const isPublic = checkIsPublicRoute(pathname)

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider
                attribute="class"
                defaultTheme="dark"
                enableSystem
                disableTransitionOnChange
            >
                <AuthProvider>
                    <Toaster />
                    <SidebarProvider>
                        {!isPublic && <SidebarComponent />}
                        <SidebarInset className="overflow-hidden">
                            {!isPublic && <HeaderSidebar />}
                            <FormBuilderProvider>
                                {children}
                            </FormBuilderProvider>
                        </SidebarInset>
                    </SidebarProvider>
                </AuthProvider>
            </ThemeProvider>
        </QueryClientProvider>
    )
}