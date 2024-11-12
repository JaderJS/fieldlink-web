import { Footer } from "@/components/global/footer";
import { Banner, BannerComponent, BannerContent } from "@/components/landpage/parallax-banner";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TYPOGRAPHY } from "@/constants/typography";

export default function About() {
    return (
        <>
            <BannerComponent src="https://c.pxhere.com/photos/f5/e5/satellite_iss_international_space_station_space_spaceship_station_science_universe-1059405.jpg!d">
                <BannerContent className="flex flex-col">
                    <h1 className="text-8xl lg:text-9xl text-primary-foreground font-bold">Foco em você</h1>
                </BannerContent>
            </BannerComponent>
            <section className="md:px-16 lg:px-44 m-12">
                <h3 className="text-2xl font-semibold leading-none tracking-tight py-6">{TYPOGRAPHY.about.history.text}</h3>
                <p className="text-justify text-muted-foreground antialiased">{TYPOGRAPHY.about.history.description.join(`\n`)}</p>

                <div className="grid sm:grid-cols-1 md:grid-cols-1 lg:grid-cols-3 gap-6 pt-12">
                    {TYPOGRAPHY.about.objectives.map(({ text, description }, index) => (
                        <Card className="group rounded-l relative overflow-hidden" key={index}>
                            <div className="absolute inset-0 bg-fieldlink-secondary w-1.5 transition-transform duration-300 ease-in-out transform -translate-x-full group-hover:translate-x-0"></div>
                            <div className="group relative transition-transform duration-300 ease-in-out transform group-hover:translate-x-2">
                                <CardHeader>
                                    <CardTitle>{text}</CardTitle>
                                    <CardDescription>{description}</CardDescription>
                                </CardHeader>
                            </div>
                        </Card>
                    ))}
                </div>
            </section>
            <BannerComponent src="https://c.pxhere.com/photos/aa/a4/solder_soldering_station_tin_board_electronics_electrical_engineering_technology_circuit-1058830.jpg!d">
                <BannerContent className="flex flex-col">
                    <h1 className="text-8xl lg:text-9xl text-primary-foreground font-bold">Laboratório completo</h1>
                    <p className="text-primary-foreground font-semibold text-lg">Serviços de manutenção e ajustes para fornecer sempre o melhor desenpenho</p>
                </BannerContent>
            </BannerComponent>
            <section className="md:px-16 lg:px-64 m-12">
                <h3 className="text-2xl font-semibold leading-none tracking-tight py-6">{TYPOGRAPHY.about.lab.text}</h3>
                <p className="text-justify text-muted-foreground antialiased">{TYPOGRAPHY.about.lab.description.join(`\n`)}</p>
            </section>
            <Footer />
        </>
    )
}