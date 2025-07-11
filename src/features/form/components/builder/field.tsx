import { ZodObject, ZodTypeAny, ZodString, ZodNumber, ZodBoolean, ZodDate, ZodArray, ZodEffects } from "zod";
import { ControllerRenderProps, UseFormReturn, useFieldArray, useFormContext } from "react-hook-form";
import React from "react";
import { FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { getFieldMeta } from "@/features/form/core/utils";
import { BuilderFieldArray } from "@/features/form/components/builder/field.array";
import { customFieldComponents } from ".";

export type CustomFieldRender = {
    [key: string]: (params: {
        field: ControllerRenderProps
        fieldSchema: ZodTypeAny
        methods: UseFormReturn<any>
    }) => React.ReactNode
}

type GenerateFormChildrenParams = {
    schema: ZodObject<any> | ZodEffects<ZodObject<any>>
    methods: UseFormReturn<any>
    formRef: React.RefObject<{ submit: (data: any) => void } | null>
    basePath?: string
    customRender?: CustomFieldRender
}

export function generateFormChildren({ schema, methods, formRef, basePath = "", customRender }: GenerateFormChildrenParams): React.ReactNode {
    const shape = schema instanceof ZodEffects
        ? (schema._def.schema as ZodObject<any>).shape as Record<string, ZodTypeAny>
        : schema.shape as Record<string, ZodTypeAny>

    const getInputType = (fieldSchema: ZodTypeAny): string => {
        if (fieldSchema instanceof ZodString) {
            const checks = fieldSchema._def.checks;
            if (checks?.some((c: any) => c.kind === "email")) return "email";
            if (checks?.some((c: any) => c.kind === "url")) return "url";
            return "text";
        }
        if (fieldSchema instanceof ZodNumber) return "number";
        if (fieldSchema instanceof ZodBoolean) return "checkbox";
        if (fieldSchema instanceof ZodDate) return "date";
        return "text";
    }

    return (
        <div className="flex flex-col space-y-4">
            {Object.entries(shape).map(([fieldName, fieldSchema]) => {
                const fullPath = basePath ? `${basePath}.${fieldName}` : fieldName;

                // Subobjeto (recursivo)
                if (fieldSchema instanceof ZodObject || fieldSchema instanceof ZodEffects) {
                    return (
                        <fieldset key={fullPath} className="rounded p-4">
                            <legend className="font-bold">{fieldName}</legend>
                            {generateFormChildren({
                                schema: fieldSchema,
                                methods,
                                formRef,
                                basePath: fullPath,
                            })}
                        </fieldset>
                    )
                }

                if (fieldSchema instanceof ZodArray && fieldSchema._def.type instanceof ZodObject) {
                    return (
                        <BuilderFieldArray
                            key={fullPath}
                            methods={methods}
                            fieldSchema={fieldSchema}
                            path={fullPath}
                            formRef={formRef}
                        />
                    )
                }

                // if (customRender?.[fullPath]) {
                //     return (
                //         <FormField
                //             key={fullPath}
                //             name={fullPath}
                //             control={methods.control}
                //             render={({ field }) => (
                //                 <FormItem>
                //                     <FormLabel>{fieldName}</FormLabel>
                //                     <FormControl>
                //                         {customRender?.[fullPath]({ field, fieldSchema, methods })}
                //                     </FormControl>
                //                     <FormMessage />
                //                 </FormItem>
                //             )}
                //         />
                //     )
                // }

                const inputType = getInputType(fieldSchema)
                const meta = getFieldMeta(fieldSchema, { name: fieldName })
                if (inputType in customFieldComponents || !!customRender?.[fullPath]) {
                    const Field = customFieldComponents[!!customRender?.[fullPath] ? "customField" : inputType as keyof typeof customFieldComponents]
                    // console.log(meta.label, Field)
                    return (
                        <Field
                            key={fullPath}
                            name={fullPath}
                            fieldschema={fieldSchema}
                            formRef={formRef}
                            label={meta.label}
                            description={meta.description}
                            children={({ field }) =>
                                customRender?.[fullPath]?.({ field, fieldSchema, methods }) ?? null
                            }
                        />
                    )
                }

                //Aplica o field padrão
                const Field = customFieldComponents.text
                return (
                    <Field
                        key={fullPath}
                        name={fullPath}
                        fieldschema={fieldSchema}
                        formRef={formRef}
                        label={meta.label}
                        description={meta.description}
                    />
                )

            })}
        </div>
    );
}

export const generateDescribe = ({ label, showLabel, description }: { label: string, showLabel?: boolean, description?: string }) => {
    return JSON.stringify({ label, showLabel, description })
}