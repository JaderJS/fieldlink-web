'use client'

import * as React from "react"
import { useFormContext } from "react-hook-form"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { BaseFieldProps } from "./types"

export const FormFieldCustom = React.forwardRef<HTMLButtonElement, BaseFieldProps>(
    ({ name, label, description, formRef, showLabel = true, fieldschema, children, ...props }, ref) => {
        const form = useFormContext()

        return (
            <FormField
                control={form.control}
                name={name}
                render={({ field }) => (
                    <FormItem>
                        {showLabel && <FormLabel>{label ?? name}</FormLabel>}
                        <FormDescription>{description}</FormDescription>
                        <FormControl>
                            {children?.({ field, fieldSchema: fieldschema, form })}
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )}
            />
        )
    }
)

FormFieldCustom.displayName = "FormFieldCustom"
