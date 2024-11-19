import { FlowRadioPP } from "@/components/flow/radio-pp";
import { Footer } from "@/components/global/footer";
import { CallToAction } from "@/components/landpage/call-to-action";
import { BannerComponent, BannerContent } from "@/components/landpage/parallax-banner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TYPOGRAPHY } from "@/constants/typography";
import { ReactFlowProvider } from "@xyflow/react";
import Link from "next/link";

export default function Page() {

    const { banner01, banner02, banner03, features, applications } = TYPOGRAPHY.analog

    const classNameSection = `md:px-16 lg:px-44 p-12 lg:p-32`

    return (
        <>
            <BannerComponent src={banner01.src}>
                <BannerContent className="flex flex-col">
                    <h1 className="text-5xl lg:text-9xl text-primary-foreground text-center font-bold">{TYPOGRAPHY.analog.banner01.text}</h1>
                    <p className="text-primary-foreground font-semibold text-xl text-center">{TYPOGRAPHY.analog.banner01.description}</p>
                </BannerContent>
            </BannerComponent>

            <section className={classNameSection}>
                {TYPOGRAPHY.analog.overview.map((text, index) => (
                    <p key={index} className="text-justify text-muted-foreground antialiased py-3">{text}</p>
                ))}
            </section>

            <BannerComponent src={banner02.src}>
                <BannerContent className="flex flex-col">
                    <h1 className="text-4xl lg:text-6xl text-center text-primary-foreground font-bold">{banner02.title}</h1>
                    <p className="text-primary-foreground font-semibold text-center text-xl">{banner02.subtitle}</p>
                </BannerContent>
            </BannerComponent>

            <section className={classNameSection}>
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

            <BannerComponent src={banner03.src}>
                <BannerContent className="flex flex-col">
                    <h1 className="text-4xl lg:text-6xl text-primary-foreground font-bold">{banner03.title}</h1>
                    <p className="text-primary-foreground font-semibold text-xl">{banner03.subtitle}</p>
                </BannerContent>
            </BannerComponent>

            <section className={classNameSection}>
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
                <Link href={`/asks`}>
                    <h3 className="text-2xl text-center text-primary font-bold pt-6 underline">Perguntas frequentes</h3>
                </Link>
            </section>
            <CallToAction />
            <Footer />
        </>
    )
}

