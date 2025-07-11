// components/form/fields/input-boolean.tsx
'use client'

import * as React from "react"
import { useFormContext } from "react-hook-form"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { BaseFieldProps } from "./types"

export const FormFieldText = React.forwardRef<HTMLInputElement, BaseFieldProps>(
    ({ name, label, description, formRef, showLabel = true, children, ...props }, ref) => {
        const form = useFormContext()

        return (
            <FormField
                control={form.control}
                name={name}
                render={({ field }) => (
                    <FormItem className="flex flex-col space-y-1">
                        {showLabel && <FormLabel>{label ?? name}</FormLabel>}
                        <FormDescription>{description}</FormDescription>
                        <FormControl>
                            <Input
                                {...field}
                                onBlur={() => form.handleSubmit(formRef.current?.submit!)()}
                                ref={ref}
                                {...props}
                            />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        )
    }
)

FormFieldText.displayName = "FormFieldText"
