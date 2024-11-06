'use client'
import { Banner } from "@/components/landpage/parallax-banner"
import { MapPin } from "lucide-react"
import { ParallaxBanner } from "react-scroll-parallax"

export default function Contact() {
    return (
        <>
            <ParallaxBanner
                layers={[{ image: '/image-contact.png', speed: -5 }]}
                className="aspect-[2/1]"
            >
                <div className="absolute inset-0 flex items-center justify-center bg-primary-foreground/80">
                    <div className="flex bg-primary-foreground p-24">

                        <div className="inline-flex text-muted-foreground">
                            <MapPin />
                            <p>Travessa Antartica, n75, setor norte, Colider-MT</p>
                        </div>
                    </div>
                </div>
            </ParallaxBanner>
        </>
    )
}