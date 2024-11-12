import { TYPOGRAPHY } from "@/constants/typography"
import { Button } from "../ui/button"

export const CallToAction = () => {
    return (
        <section className="md:px-16 lg:px-44 m-12 p-12">
            <h3 className="text-2xl font-semibold leading-none tracking-tight py-6">{TYPOGRAPHY.budget.question}</h3>
            <Button className="bg-fieldlink-secondary hover:bg-fieldlink-secondary/90 font-semibold">Solicite um orçamento</Button>
        </section>
    )
}