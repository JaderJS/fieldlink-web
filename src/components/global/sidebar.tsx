import { ArrowUpDown, Calendar, DollarSign, Home, Inbox, LogOut, MoreHorizontal, Package, Search, Settings, TabletSmartphone, User, Users } from "lucide-react"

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
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { useAuth } from "@/providers/auth"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "../ui/dropdown-menu"
import logo from '/public/logo.png'
import Link from "next/link"
import Image from "next/image"
import { Separator } from "../ui/separator"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "../ui/breadcrumb"


const items = [
    {
        title: "Home",
        url: "/",
        icon: Home,
    },
    {
        title: "Propriedades",
        url: "/properties",
        icon: Inbox,
    },
    {
        title: "Grupos",
        url: "/groups",
        icon: Users,
    },
    {
        title: "Equipamentos",
        url: "/equipments",
        icon: TabletSmartphone,
    },


]

const services = [
    {
        title: "Serviços",
        url: "/services",
        icon: Inbox,
    },
]

const stock = [
    {
        title: "Estoque",
        url: "/products",
        icon: Package,
    },
]

const simulations = [
    {
        title: "Financeiro",
        url: "/adm/finance",
        icon: DollarSign,
    },
]

const finance = [
    {
        title: "Simulação",
        url: "/simulation",
        icon: Package,
    },
]

const SidebarComponent = () => {

    const { user, logout } = useAuth()
    const { open } = useSidebar()

    return (
        <>
            <Sidebar collapsible="icon">
                <SidebarHeader className="flex flex-row bg-muted">
                    <Image src={logo} alt="Fieldlink solutions" quality={100} className="h-10 w-10 object-contain antialiased" />
                    {open && <>
                        <div className="flex flex-col">
                            <h3 className="text-2xl antialiased font-semibold">Fieldlink</h3>
                            <p className="text-xs">Soluções em telecomunicação</p>
                        </div>
                    </>}
                </SidebarHeader>
                <SidebarSeparator />
                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupLabel>Financeiro</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {finance.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild>
                                            <a href={item.url}>
                                                <item.icon />
                                                <span>{item.title}</span>
                                            </a>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                    <SidebarGroup>
                        <SidebarGroupLabel>Documentações</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {items.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild>
                                            <a href={item.url}>
                                                <item.icon />
                                                <span>{item.title}</span>
                                            </a>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                    <SidebarGroup>
                        <SidebarGroupLabel>Serviços</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {services.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild>
                                            <a href={item.url}>
                                                <item.icon />
                                                <span>{item.title}</span>
                                            </a>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                    <SidebarGroup>
                        <SidebarGroupLabel>Estoque</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {stock.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild>
                                            <a href={item.url}>
                                                <item.icon />
                                                <span>{item.title}</span>
                                            </a>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                    <SidebarGroup>
                        <SidebarGroupLabel>Estoque</SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {simulations.map((item) => (
                                    <SidebarMenuItem key={item.title}>
                                        <SidebarMenuButton asChild>
                                            <a href={item.url}>
                                                <item.icon />
                                                <span>{item.title}</span>
                                            </a>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>
                <SidebarFooter >
                    {open && <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <div className="flex items-center justify-around hover:bg-muted rounded-sm p-2">
                                <Avatar className="h-12 w-12">
                                    <AvatarImage src={user?.avatarUrl} />
                                    <AvatarFallback>{user?.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col text-center">
                                    <p className="text-sm">{user?.name}</p>
                                    <p className="text-xs text-amber-500">{user?.role}</p>
                                </div>
                                <MoreHorizontal className="h-4 w-4" />
                            </div>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="right" align="end">
                            <DropdownMenuItem onClick={() => logout()}>
                                <LogOut />
                                <span>Sair</span>
                            </DropdownMenuItem>
                            <Link href={`/profile`}>
                                <DropdownMenuItem>
                                    <User />
                                    <span>Editar perfil</span>
                                </DropdownMenuItem>
                            </Link>
                        </DropdownMenuContent>
                    </DropdownMenu>}
                </SidebarFooter>
            </Sidebar>

        </>

    )
}

export { SidebarComponent }