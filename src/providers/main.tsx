'use client'

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactNode, useState } from "react"
import { Toaster } from "@/components/ui/sonner"
import { ThemeProvider } from "@/components/global/theme.global"
import { NavBar } from "@/components/global/navbar"
import { checkIsPublicRoute } from "@/functions/utils"
import { usePathname } from "next/navigation"
import { AuthProvider } from "./auth"
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { SidebarComponent } from "@/components/global/sidebar"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"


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
                    <SidebarProvider>
                        {!isPublic && <SidebarComponent />}
                        {/* <div className="h-dvh w-dvw flex flex-col"> */}
                        <SidebarInset>
                            <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
                                <SidebarTrigger className="p-6" />
                                <Separator orientation="vertical" className="mr-2 h-4" />
                                <Breadcrumb>
                                    <BreadcrumbList>
                                        <BreadcrumbItem className="hidden md:block">
                                            <BreadcrumbLink href="#">
                                                Home
                                            </BreadcrumbLink>
                                        </BreadcrumbItem>
                                        <BreadcrumbSeparator className="hidden md:block" />
                                        <BreadcrumbItem>
                                            <BreadcrumbPage>Home</BreadcrumbPage>
                                        </BreadcrumbItem>
                                    </BreadcrumbList>
                                </Breadcrumb>
                            </header>
                            {children}
                        </SidebarInset>

                        {/* </div> */}
                    </SidebarProvider>
                </AuthProvider>
            </ThemeProvider>
        </QueryClientProvider>
    )
}