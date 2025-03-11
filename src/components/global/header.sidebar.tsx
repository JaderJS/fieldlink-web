
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "../ui/sidebar"
import { usePathname } from "next/navigation"
import { Fragment } from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "../ui/dropdown-menu"
import { Button } from "../ui/button"
import { Bell } from "lucide-react"
import { Notification } from "./notification"

export const breadcrumbConfig = {
    adm: { label: "Administração", redirect: false },
    sell: { label: "Vendas", redirect: true },
    purchase: { label: "Compras", redirect: true },
    stock: { label: "Estoque", redirect: true },
    users: { label: "Usuários", redirect: true },
    settings: { label: "Configurações", redirect: true },
    transaction: { label: "Transações", redirect: true },
    service: { label: "Serviço", redirect: true },
    product: { label: "product", redirect: true },
    equipment: { label: "Equipamento", redirect: true },
    daily: { label: "Paginas", redirect: true },
    station: { label: "Estação", redirect: true }
}

const HeaderSidebar = () => {
    const pathname = usePathname()

    const pathSegments = pathname.split("/").filter(Boolean)

    return (

        <header className="flex flex-row justify-between h-16 shrink-0 items-center gap-2 border-b px-4">
            <div className="flex items-center">
                <SidebarTrigger className="p-2" />
                <Separator orientation="vertical" className="mr-2 h-4" />
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem className="hidden md:block">
                            <BreadcrumbLink href="/">Home</BreadcrumbLink>
                        </BreadcrumbItem>
                        {pathSegments.map((segment, index) => {
                            const fullPath = `/${pathSegments.slice(0, index + 1).join("/")}`
                            const isLast = index === pathSegments.length - 1

                            const config = breadcrumbConfig[segment as keyof typeof breadcrumbConfig]
                            const label = config ? config.label : segment

                            return (
                                <Fragment key={index}>
                                    <BreadcrumbSeparator />
                                    <BreadcrumbItem>
                                        {isLast ? (
                                            <BreadcrumbPage className="font-semibold">{label}</BreadcrumbPage>
                                        ) : (
                                            <BreadcrumbLink href={fullPath}>{label}</BreadcrumbLink>
                                        )}
                                    </BreadcrumbItem>
                                </Fragment>
                            )
                        })}
                    </BreadcrumbList>
                </Breadcrumb>
            </div>

            <Notification />
        </header>
    )
}

export { HeaderSidebar }