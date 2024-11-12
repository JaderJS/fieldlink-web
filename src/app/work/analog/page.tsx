import { FlowRadioPP } from "@/components/flow/radio-pp";
import { CallToAction } from "@/components/landpage/call-to-action";
import { BannerComponent, BannerContent } from "@/components/landpage/parallax-banner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TYPOGRAPHY } from "@/constants/typography";
import { ReactFlowProvider } from "@xyflow/react";

export default function Page() {

    const { banner02, features, applications } = TYPOGRAPHY.analog

    return (
        <>
            <BannerComponent src="https://c.pxhere.com/photos/f5/e5/satellite_iss_international_space_station_space_spaceship_station_science_universe-1059405.jpg!d">
                <BannerContent className="flex flex-col">
                    <h1 className="text-8xl lg:text-9xl text-primary-foreground font-bold">{TYPOGRAPHY.analog.banner01.text}</h1>
                    <p className="text-primary-foreground font-semibold text-xl">{TYPOGRAPHY.analog.banner01.description}</p>
                </BannerContent>
            </BannerComponent>

            <section className="md:px-16 lg:px-44 m-12">
                {TYPOGRAPHY.analog.overview.map((text, index) => (
                    <p key={index} className="text-justify text-muted-foreground antialiased py-3">{text}</p>
                ))}
            </section>

            <BannerComponent src={banner02.src}>
                <BannerContent className="flex flex-col">
                    <h1 className="text-4xl lg:text-6xl text-primary-foreground font-bold">{banner02.title}</h1>
                    <p className="text-primary-foreground font-semibold text-xl">{banner02.subtitle}</p>
                </BannerContent>
            </BannerComponent>

            <section className="md:px-16 lg:px-44 m-12">
                <h3 className="text-4xl lg:text-5xl text-primary text-center font-bold p-12">Features</h3>
                <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map(({ icon: Icon, text, description }, index) => (
                        <Card key={index} >
                            <CardContent className="flex justify-center items-center mt-12">
                                <Icon className="h-24 w-24" />
                            </CardContent>
                            <CardHeader>
                                <CardTitle>{text}</CardTitle>
                                <CardDescription>{description}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </section>

            <BannerComponent src={banner02.src}>
                <BannerContent className="flex flex-col">
                    <h1 className="text-4xl lg:text-6xl text-primary-foreground font-bold">{banner02.title}</h1>
                    <p className="text-primary-foreground font-semibold text-xl">{banner02.subtitle}</p>
                </BannerContent>
            </BannerComponent>

            <section className="md:px-16 lg:px-44 m-12">
                <h3 className="text-4xl lg:text-5xl text-primary text-center font-bold p-12">Aplicações</h3>
                <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {applications.map(({ icon: Icon, title, description }, index) => (
                        <Card key={index} >
                            <CardContent className="flex justify-center items-center mt-12">
                                <Icon className="h-24 w-24" />
                            </CardContent>
                            <CardHeader>
                                <CardTitle>{title}</CardTitle>
                                <CardDescription>{description}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
                {/* <div className="relative h-96 bg-dots-pattern bg-dots-size">
                    <div className="absolute inset-0 opacity-10"></div>
                    jader
                </div> */}
            </section>
            <ReactFlowProvider>
                <FlowRadioPP />
            </ReactFlowProvider>
            <CallToAction />
        </>
    )
}

