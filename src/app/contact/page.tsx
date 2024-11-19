'use client'
import { Footer } from "@/components/global/footer"
import { Banner } from "@/components/landpage/parallax-banner"
import { MapPin } from "lucide-react"
import { ParallaxBanner } from "react-scroll-parallax"
import { FaWhatsapp } from "react-icons/fa"
import { CONTENT } from "@/constants/landpage"

export default function Contact() {

    const { contact } = CONTENT
    return (
        <>
            <ParallaxBanner
                layers={[{ image: '/image-contact.png', speed: -15 }]}
                className="aspect-[2/1] h-screen"
            >
                <div className="absolute inset-0 flex items-center justify-center bg-primary-foreground/80">
                    <div className="flex flex-col bg-primary-foreground p-24">

                        <p className="text-muted-foreground font-semibold pt-6">Telefones para contato</p>
                        {contact.map((contact, index) => (
                            <div key={index} className="inline-flex gap-3 space-y-1 items-center text-muted-foreground group">
                                <FaWhatsapp className="h-6 w-6 group-hover:text-emerald-500" />
                                <a
                                    href={`https://wa.me/${contact.phone.replace(/\D/g, "")}?text=Olá, ${contact.name}!`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <span className="group-hover:text-emerald-500">{contact.phone}</span>
                                </a>
                                <span className="group-hover:text-emerald-500">({contact.name})</span>
                            </div>
                        ))}
                        <h3 className="text-muted-foreground antialiased font-semibold pt-6">Endereço</h3>
                        <div className="inline-flex gap-3 text-muted-foreground">
                            <MapPin />
                            <a
                                href={`https://www.google.com/maps?q=${encodeURIComponent("Travessa Antartica, n75, setor norte, Colider-MT")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="hover:underline"
                            >
                                Travessa Antartica, n75, setor norte, Colider-MT
                            </a>
                        </div>
                    </div>
                </div>
            </ParallaxBanner>
            <Footer />
        </>
    )
}