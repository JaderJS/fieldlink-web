import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuAction,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarSeparator,
    SidebarTrigger,
    useSidebar,
} from "@/components/ui/sidebar"
import logo from '@/../public/logo.png'
import Link from "next/link"
import Image from "next/image"
import { RiFilePdf2Fill } from "@remixicon/react"
import { IconBrandProducthunt, IconDashboard, IconMenuOrder, IconMoneybagHeart, IconPdf, IconPlaystationSquare, IconShoppingBag, IconTower } from "@tabler/icons-react"
import { NavMain } from "./nav.main"
import { NavUser } from "./nav.user"
import { NavSecondary } from "./nav.secondary"

const sidebar = {
    navMain: [
        { title: "Dashboard", url: "/adm", icon: IconDashboard },
        { title: "Financeiro", url: "/adm/transaction", icon: IconMoneybagHeart },
        { title: "Produtos", url: "/product", icon: IconBrandProducthunt },
        { title: "Compras", url: "/cart", icon: IconShoppingBag },
        { title: "Vendas/Serviços", url: "/order", icon: IconMenuOrder },
        { title: "PDF", url: "/pdf", icon: IconPdf },
    ],
    navSecondary: [
        { name: "Propriedades", url: "/properties", icon: IconTower },
    ]
}

const AppSideBar = ({ ...props }: React.ComponentProps<typeof Sidebar>) => {
    return (
        <>
            <Sidebar collapsible="offcanvas" {...props}>
                <SidebarHeader>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                className="data-[slot=sidebar-menu-button]:!p-1.5"
                            >
                                <Link href={`/`} className="p-6">
                                    <Image src={logo} alt="Fieldlink solutions" quality={100} className="h-10 w-10 object-contain antialiased" />
                                    <span className="text-xs font-semibold">Soluções em rádio comunicação</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarHeader>
                <SidebarContent>
                    <NavMain items={sidebar.navMain} />
                    <NavSecondary items={sidebar.navSecondary} />
                </SidebarContent>
                <SidebarFooter>
                    <NavUser />
                </SidebarFooter>
            </Sidebar>
        </>
    )
}



export { AppSideBar }