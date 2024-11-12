import { Footer } from "@/components/global/footer"
import { Separator } from "@/components/ui/separator"
import { TYPOGRAPHY } from "@/constants/typography"
import Link from "next/link"

export default function Page() {
    return (
        <>
            <section className="md:px-16 lg:px-44 m-12">
                <h3 className="text-4xl text-center font-bold leading-none tracking-tight py-6">Perguntas frequentes</h3>
                {TYPOGRAPHY.asks.map(({ question, answer }, index) => (
                    <div key={index}>
                        <h3 className="text-2xl font-semibold leading-none tracking-tight py-6">{question}</h3>
                        <p className="text-justify text-muted-foreground antialiased">{answer}<Link href={'#'}>..</Link></p>
                        <Separator/>
                    </div>
                ))}
            </section>
            <Footer />
        </>
    )
}