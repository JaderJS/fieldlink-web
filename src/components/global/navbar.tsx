'use client'

import { PenTool, RadioTower, Rocket, Search } from "lucide-react"
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle } from "../ui/navigation-menu"
import Link from "next/link"
import { forwardRef } from "react"
import { cn } from "@/lib/utils"
import logo from '/public/logo.png'
import Image from "next/image"
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarTrigger } from "../ui/menubar"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { useRouter } from "next/navigation"
import { useAuth } from "@/providers/auth"

export const NavBar = () => {

    const { push } = useRouter()
    const { user, logout } = useAuth()

    return (
        <header className="bg-primary-foreground flex justify-between items-center p-6">
            <Link href={'/'}>
                <Image src={logo} alt="Fieldlink solutions" className="h-14 w-14" />
            </Link>
            <div className="flex gap-x-3">

                <Menubar className="border-0 bg-primary-foreground shadow-none">
                    <MenubarMenu>
                        <MenubarTrigger className=" transition-all duration-100">
                            <Avatar className="w-12 h-12">
                                <AvatarFallback className="font-bold">{user?.name.slice(0, 2).toLocaleUpperCase()}</AvatarFallback>
                                <AvatarImage src={user?.avatarUrl} />
                            </Avatar>
                        </MenubarTrigger>
                        <MenubarContent className="mr-3">
                            <MenubarItem>
                                <p>
                                    <span className="font-bold">{user?.name}</span> | <span>{user?.email}</span>
                                </p>
                            </MenubarItem>
                            <MenubarSeparator />
                            <MenubarItem onClick={() => push('/profile')}>Meu perfil</MenubarItem>
                            <MenubarSeparator />
                            <MenubarItem onClick={() => logout()}> Logout</MenubarItem>
                        </MenubarContent>
                    </MenubarMenu>
                </Menubar>

            </div>
        </header>
    )
}

const ListItem = forwardRef<React.ElementRef<"a">, React.ComponentPropsWithoutRef<"a">>(({ className, title, children, ...props }, ref) => {
    return (
        <li>
            <NavigationMenuLink asChild>
                <a
                    ref={ref}
                    className={cn(
                        "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-hidden transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
                        className
                    )}
                    {...props}
                >
                    <div className="text-sm font-medium leading-none">{title}</div>
                    <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
                        {children}
                    </p>
                </a>
            </NavigationMenuLink>
        </li>
    )
})
ListItem.displayName = "ListItem"