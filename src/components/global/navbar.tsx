import { PenTool, RadioTower, Rocket, Search } from "lucide-react"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger, navigationMenuTriggerStyle } from "../ui/navigation-menu"
import Link from "next/link"
import { forwardRef } from "react"
import { cn } from "@/lib/utils"
import logo from '/public/logo.png'
import Image from "next/image"

export const NavBar = () => {
    return (
        <header className="bg-primary-foreground flex justify-between items-center p-6">
            <Link href={'/'}>
                <Image src={logo} alt="Fieldlink solutions" className="h-14 w-14" />
            </Link>
            <div className="flex gap-x-3">
                <NavigationMenu>
                    <NavigationMenuList>
                        <NavigationMenuItem>
                            <NavigationMenuTrigger>Serviços</NavigationMenuTrigger>
                            <NavigationMenuContent>
                                <ul className="grid gap-3 p-6 md:w-[400px] lg:w-[500px] lg:grid-cols-[.75fr_1fr]">
                                    <li className="row-span-3">
                                        <NavigationMenuLink asChild>
                                            <a
                                                className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-fieldlink/50 to-fieldlink/70 p-6 no-underline outline-none focus:shadow-md"
                                                href="/"
                                            >
                                                <RadioTower className="h-6 w-6" />
                                                <div className="mb-2 mt-4 text-lg font-medium">
                                                    FieldLink
                                                </div>
                                                <p className="text-sm leading-tight text-muted font-semibold">
                                                    A FielLink Solutions, oferece muito mais do que produtos, soluções ideias para impulsionar suas comunicações
                                                </p>
                                            </a>
                                        </NavigationMenuLink>
                                    </li>
                                    <ListItem href="/work/digital" title="Rádios digitais">
                                        Aprenda mais sobre o serviço de comunicação digital.
                                    </ListItem>
                                    <ListItem href="/work/analog" title="Rádios analógicos">
                                        O bom e velho rádio analógico, sendo repassado por gerações
                                    </ListItem>
                                    <ListItem href="/work/analog" title="Calculadora">
                                        Veja por você mesmo o quanto o sistema de rádio pode gerar de economia
                                    </ListItem>
                                    <li className="col-span-2">
                                        <NavigationMenuLink asChild>
                                            <a
                                                className="flex h-full w-full select-none flex-col justify-end rounded-md bg-gradient-to-b from-fieldlink-secondary/50 to-fieldlink-secondary/70 p-6 no-underline outline-none focus:shadow-md"
                                                href="/draw"
                                            >
                                                <PenTool className="h-6 w-6" />
                                                <div className="mb-2 mt-4 text-lg font-medium">
                                                    Draw
                                                </div>
                                                <p className="text-sm leading-tight text-muted font-semibold">
                                                    Desenhe você mesmo a topologia do seu sistema de rádio
                                                </p>
                                            </a>
                                        </NavigationMenuLink>
                                    </li>
                                </ul>
                            </NavigationMenuContent>
                        </NavigationMenuItem>

                        <NavigationMenuItem>
                            <Link href={`/about`} legacyBehavior passHref>
                                <NavigationMenuLink className={navigationMenuTriggerStyle()}>Sobre</NavigationMenuLink >
                            </Link>
                        </NavigationMenuItem>

                        <NavigationMenuItem>
                            <Link href={`/contact`} legacyBehavior passHref>
                                <NavigationMenuLink className={navigationMenuTriggerStyle()}>Contato</NavigationMenuLink >
                            </Link>
                        </NavigationMenuItem>
                    </NavigationMenuList>
                </NavigationMenu>
                <div className="flex w-full max-w-sm items-center space-x-2 ">
                    <Input className="placeholder:text-white" />
                    <Button size="icon" variant="ghost"><Search /></Button>
                </div>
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
                        "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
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