import { cn } from "@/lib/utils"
import debounce from "lodash.debounce"
import * as React from "react"

type InputType = React.HTMLInputTypeAttribute | "currency"

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    currencyFormat?: Intl.NumberFormat
    onCallback?: (data: number) => void
    type?: InputType
}

const defaultCurrencyFormat = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
})

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className, type = "text", currencyFormat, onCallback, onChange, onFocus, value, ...props }, ref) => {
        const isCurrency = type === "currency"
        const inputType = isCurrency ? "text" : type

        const handleChangeDebounced = React.useCallback(debounce((data: number) => {
            onCallback?.(data)
        }, 1000), [])

        const formatCurrency = (value: number) => {
            return (currencyFormat ?? defaultCurrencyFormat).format(value)
        }

        const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
            if (isCurrency) {
                const target = e.currentTarget
                target.setSelectionRange(target.value.length, target.value.length)
            }
            onFocus?.(e)
        }

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            if (isCurrency) {
                const target = e.currentTarget
                const numericValue = Number(target.value.replace(/[^0-9-]/g, "")) / 100;
                // const numericValue = Number(target.value.replace(/\D/g, "")) / 100
                e.target.value = String(numericValue)
                handleChangeDebounced(numericValue)
                onChange?.({ ...e, target: { ...e.target, value: numericValue.toString() } })
            }
            onChange?.(e)
        }

        const intervalValue = isCurrency && value !== undefined ? formatCurrency(Number(value)) : value

        return (
            <input
                type={inputType}
                className={cn(
                    "flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm",
                    "ring-offset-background file:border-0 file:bg-transparent file:text-sm",
                    "file:font-medium file:text-foreground placeholder:text-muted-foreground",
                    "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                    "focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
                    "bg-transparent",
                    isCurrency && "text-end",
                    className,
                )}
                maxLength={isCurrency ? 22 : undefined}
                value={intervalValue}
                onFocus={handleFocus}
                onChange={handleChange}
                ref={ref}
                {...props}
            />
        )
    },
)
Input.displayName = "Input"

export { Input }