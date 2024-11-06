'use client'

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { ReactNode, useState } from "react"
import { Toaster } from "@/components/ui/sonner"
import { ThemeProvider } from "@/components/global/theme.global"
import { NavBar } from "@/components/global/navbar"
import { ParallaxProvider } from 'react-scroll-parallax'


export default function Provider({ children }: { children: ReactNode }) {
    const [queryClient] = useState(() => new QueryClient())

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider
                attribute="class"
                defaultTheme="system"
                enableSystem
                disableTransitionOnChange
            >
                <Toaster />
                <NavBar />
                <ParallaxProvider>
                    {children}
                </ParallaxProvider>
            </ThemeProvider>
        </QueryClientProvider>
    )
}