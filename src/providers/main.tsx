'use client'

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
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

const queryClient = new QueryClient()

export default function Provider({ children }: { children: ReactNode }) {
    // const [queryClient] = useState(() => new QueryClient())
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