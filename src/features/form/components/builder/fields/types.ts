import { ReactNode } from "react"
import { UseFormReturn } from "react-hook-form"
import { ZodTypeAny } from "zod"

export interface BaseFieldProps {
    name: string
    formRef: React.RefObject<{ submit: (data: any) => void } | null>
    fieldschema: ZodTypeAny,
    label?: string
    description?: string
    showLabel?: boolean
    children?: (params: {
        field: any
        fieldSchema: ZodTypeAny
        form: UseFormReturn<any>
    }) => React.ReactNode
}

export interface CheckboxFieldProps extends BaseFieldProps { }

export interface TextFieldProps extends BaseFieldProps { }
