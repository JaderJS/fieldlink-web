'use client'
import Autoplay from "embla-carousel-autoplay"
import { useRef } from "react"
import Image from "next/image"

import { Carousel as Carousel_, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "../ui/carousel"

import image01 from '@/../assets/image-07.jpg'
import image02 from '@/../assets/image-02.jpg'
import image03 from '@/../assets/image-03.jpg'
import { Button } from "../ui/button"

const items = [
    { id: 0, isAction: false, src: image01, text: "Soluções em rádio comunicação", description: "Graças a tecnologia de rádio digitais você pode ampliar os horizontes da comunicação sem deixar de ter um audio de qualidade" },
    { id: 1, isAction: false, src: image02, text: "Comunicação simples e efetiva", description: "O bom e velho sistema de rádio analógico" },
    { id: 2, isAction: true, src: image03, text: "Estenda sua telefonia para onde for", description: "Com o sistema ROIP você pode enfim criar uma rede de colaboradores dentro e fora da sua empresa sem gerar custos de operadora" }
]

export const Carousel = () => {
    const plugin = useRef(Autoplay({ delay: 10000, stopOnInteraction: false }))

    return (
        <Carousel_
            className="w-full"
            opts={{ loop: true }}
            plugins={[plugin.current]}
            onMouseEnter={plugin.current.stop}
            onMouseLeave={plugin.current.reset}
        >
            <CarouselContent className="h-[700px]">
                {items.map(({ id, src, text, description,isAction }, index) => (
                    <CarouselItem key={index} className="relative flex flex-col items-center justify-center">
                        {/* <div className=" absolute flex h-16 z-10 bg-white/90 bottom-2 p-2 border-2 rounded-sm">Alguma</div> */}
                        <div className="flex flex-col space-y-1.5 p-12 z-10 bg-primary/35 hover:bg-primary/45 rounded-md group transition-all">
                            <h3 className="text-4xl lg:text-8xl font-semibold leading-none tracking-tight text-muted group-hover:scale-105 transition-all">
                                {text}
                            </h3>
                            <p className="text-lg lg:text-2xl text-muted">{description}</p>
                            {isAction &&<Button className={'bg-fieldlink text-primary-foreground shadow hover:bg-fieldlink/90'}>Action</Button>}
                        </div>
                        <Image src={src} alt="" fill className="object-cover" />
                    </CarouselItem>
                ))}
            </CarouselContent>
        </Carousel_>
    )
}