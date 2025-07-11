'use client'

import * as React from "react"
import { useFormContext } from "react-hook-form"
import { Switch } from "@/components/ui/switch"
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { BaseFieldProps } from "./types"


export const FormFieldBoolean = React.forwardRef<HTMLButtonElement, BaseFieldProps>(
    ({ name, label, description, formRef, showLabel = true, children, ...props }, ref) => {
        const form = useFormContext()

        return (
            <FormField
                control={form.control}
                name={name}
                render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                            {showLabel && <FormLabel>{label ?? name}</FormLabel>}
                            <FormDescription>{description}</FormDescription>
                        </div>
                        <FormControl>
                            <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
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

FormFieldBoolean.displayName = "InputBoolean"
