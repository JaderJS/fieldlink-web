
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "../ui/sidebar"
import { usePathname } from "next/navigation"
import { Fragment } from "react"

export const breadcrumbConfig = {
    adm: { label: "Administração", redirect: false },
    sell: { label: "Vendas", redirect: true },
    purchase: { label: "Compras", redirect: true },
    stock: { label: "Estoque", redirect: true },
    users: { label: "Usuários", redirect: true },
    settings: { label: "Configurações", redirect: true },
    transaction: { label: "Transações", redirect: true },
}

const HeaderSidebar = () => {
    const pathname = usePathname()

    const pathSegments = pathname.split("/").filter(Boolean)

    return (

        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="p-6" />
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
        </header>
    )
}

export { HeaderSidebar }