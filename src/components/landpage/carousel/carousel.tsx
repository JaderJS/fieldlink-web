'use client'

import Image, { StaticImageData } from "next/image"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "../../ui/carousel"
import Autoplay from "embla-carousel-autoplay"
import { cn } from "@/lib/utils"


import image01 from '@/../assets/image-07.jpg'
import image02 from '@/../assets/image-02.jpg'
import image03 from '@/../assets/image-03.jpg'
import { ButtonHTMLAttributes, forwardRef, HTMLAttributes, ReactNode, useRef } from "react"

const items = [
    { id: 0, src: image01, text: "Soluções de comunicação", description: "Graças a tecnologia de rádio digitais você pode ampliar os horizontes da comunicação sem deixar de ter um audio de qualidade" },
    { id: 1, src: image02, text: "Comunicação simples e efetiva", description: "O bom e velho sistema de rádio analógico" },
    { id: 2, src: image03, text: "Estenda sua telefonia para onde for", description: "Com o sistema ROIP você pode enfim criar uma rede de colaboradores dentro e fora da sua empresa sem gerar custos de operadora" }
]

interface Item {
    id: number,
    src: StaticImageData,
    text: string,
    description: string
}

const CarouselComponent = ({ children }: { children: ReactNode }) => {
    const plugin = useRef(Autoplay({ delay: 10000, stopOnInteraction: false }))

    return (
        <Carousel
            className="w-full"
            opts={{ loop: true }}
            plugins={[plugin.current]}
            onMouseEnter={plugin.current.stop}
            onMouseLeave={plugin.current.reset}
        >
            {children}
        </Carousel>
    )
}

const CarouselContentComponent = ({ children, src }: { src: StaticImageData, children?: ReactNode }) => {
    const plugin = useRef(Autoplay({ delay: 10000, stopOnInteraction: false }))

    return (
        <Carousel
            className="w-full"
            opts={{ loop: true }}
            plugins={[plugin.current]}
            onMouseEnter={plugin.current.stop}
            onMouseLeave={plugin.current.reset}
        >
            <CarouselContent className="h-[700px]">
                {items.map(({ id, src }, index) => (
                    <CarouselItem key={index} className="relative flex flex-col items-center justify-center">
                        {children}
                        {/* <div className=" absolute h-16 z-10 bg-white/90 bottom-2 p-12 border-2 rounded-sm">Alguma</div> */}
                        <Image src={src} alt="" fill className="object-cover" />
                    </CarouselItem>
                ))}
            </CarouselContent>
        </Carousel>
    )
}



const CarouselHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
    <div
        ref={ref}
        {...props}
        className={cn("flex flex-col space-y-1.5 p-12 z-10 bg-primary/35 hover:bg-primary/45 rounded-md group transition-all", className)}
    />
))
CarouselHeader.displayName = "CarouselHeader"


const CarouselTitle = forwardRef<
    HTMLParagraphElement,
    HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
    <h3
        ref={ref}
        className={cn("text-8xl font-semibold leading-none tracking-tight text-muted group-hover:scale-105 transition-all", className)}
        {...props}
    />
))
CarouselTitle.displayName = "CarouselTitle"

const CarouselDescription = forwardRef<
    HTMLParagraphElement,
    HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
    <p
        ref={ref}
        className={cn("text-2xl text-muted", className)}
        {...props}
    />
))
CarouselDescription.displayName = "CarouselDescription"

interface CarouselActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    text: string
}

const CarouselAction = forwardRef<HTMLButtonElement, CarouselActionProps>(({ className, ...props }, ref) => (
    <button
        ref={ref}
        {...props}
        className={cn(
            "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors",
            "bg-fieldlink text-primary-foreground shadow hover:bg-fieldlink/90",
            className)}
    />
))
CarouselAction.displayName = "CarouselAction"

export { CarouselComponent, CarouselContentComponent, CarouselAction, CarouselHeader, CarouselTitle, CarouselDescription }