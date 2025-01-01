import { ComponentProps, ReactNode } from "react"
import { Button } from "../ui/button"
import { cn } from "@/lib/utils"

interface BubbleButtonProps extends ComponentProps<'button'> {
    children: ReactNode
}

const BubbleButton = ({ children, className, ...props }: BubbleButtonProps) => {
    return (
        <Button {...props} className={cn(className, 'p-2 text-sm font-medium leading-none', 'data-[active=true]:text-fieldlink')} variant="ghost" >
            {children}
        </Button>
    )
}

export { BubbleButton }