import { Instagram, Key, Linkedin, MapPin } from "lucide-react"
import Link from "next/link"

const MAPS_URL = "https://www.google.com/maps/place/Link+R%C3%A1dio+Comunica%C3%A7%C3%B5es/@-10.8013696,-55.4603515,17z/data=!3m1!4b1!4m6!3m5!1s0x930789305fc81def:0xf631976cbaf9a685!8m2!3d-10.8013696!4d-55.4577766!16s%2Fg%2F11rjlvb9n0?authuser=0&entry=ttu&g_ep=EgoyMDI0MTAyOS4wIKXMDSoASAFQAw%3D%3D"

export const Footer = () => {

    return (
        <footer className="bg-foreground grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1 p-12 text-muted-foreground w-full">
            <Link href={MAPS_URL} className="inline-flex gap-x-3 text-sm items-center">
                <MapPin />
                <p>Travessa Antártica, n°75, centro, Colider-MT</p>
            </Link>
            <Link href={'https://instagram.com/jader.js'} className="inline-flex gap-x-3 text-sm items-center">
                <Instagram />
                <p>@Jader.js</p>
            </Link>
            <Link href={'https://instagram.com/jader.js'} className="inline-flex gap-x-3 text-sm items-center">
                <Linkedin />
                <p>jader.js</p>
            </Link>
            <Link href={'/dashboard/properties'} className="inline-flex gap-x-3 text-sm items-center">
                <Key />
                <p>Dashboard</p>
            </Link>
        </footer>
    )
}