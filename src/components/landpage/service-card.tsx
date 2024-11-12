import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card"
import Image from "next/image"
import Link from "next/link"
import { Button } from "../ui/button"

import { CONTENT } from "@/constants/landpage"

export const ServiceCards = () => {

    return (
        <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-3 gap-6 p-12 text-muted-foreground w-full">
            {CONTENT.serviceCards.map(({ id, src, text, description, href, icon: Icon }, index) => (
                <Link href={href} key={id}>
                    <Card className="hover:scale-105 duration-300 transition-all">
                        <CardHeader>
                            <CardTitle>{text}</CardTitle>
                            <CardDescription className="text-justify">{description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {Icon && <Icon className="text-muted" />}
                            <Image src={src} alt="" className="rounded-sm" />
                        </CardContent>
                        <CardFooter className="flex justify-end">
                            <Button variant="ghost">Saiba mais</Button>
                            <p className="text-muted">{index + 1}</p>
                        </CardFooter>
                    </Card>
                </Link>
            ))}
        </div>
    )
}