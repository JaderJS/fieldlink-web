import { Banner } from "@/components/landpage/parallax-banner";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TYPOGRAPHY } from "@/constants/typography";
import Image from "next/image";

export default function Digital() {
    return (
        <>
            <Banner src="/image-06.jpg" text="Digital" />
            <section className="md:px-16 lg:px-64 m-12">
                <h3 className="text-2xl font-semibold leading-none tracking-tight py-6">{TYPOGRAPHY.digital.land01.text}</h3>
                <p className="text-justify text-muted-foreground antialiased">{TYPOGRAPHY.digital.land01.description}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-12">
                    {TYPOGRAPHY.digital.land01.items.map(({ icon: Icon, text, description }, index) => (
                        <Card key={index}>
                            <CardHeader>
                                <div className="w-full inline-flex justify-center items-center p-12">
                                    <Icon className="h-14 w-14" />
                                </div>
                                <CardTitle>{text}</CardTitle>
                                <CardDescription>{description}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </section>
            <Banner src="/image-06.jpg" text="Digital" />
            <section className="md:px-16 lg:px-64 m-12">
                <div className="grid md:grid-cols-2 lg:grid-cols-2">
                    <Image src={TYPOGRAPHY.digital.land02.src} alt="" />
                    <div className="flex flex-col">
                        <h3 className="text-4xl font-semibold leading-none tracking-tight py-6">{TYPOGRAPHY.digital.land02.text}</h3>
                        <p className="text-justify text-muted-foreground antialiased">{TYPOGRAPHY.digital.land02.description.join(' \n')}</p>
                    </div>
                </div>
            </section>
        </>
    )
}