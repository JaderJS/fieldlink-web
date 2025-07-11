import React from "react";
import { FormFieldBoolean } from "./fields/boolean";
import { FormFieldText } from "./fields/string";
import { FormFieldCustom } from "./fields/custom";
import { generateDescribe, generateFormChildren, type CustomFieldRender } from "./field";
import { BaseFieldProps, CheckboxFieldProps, TextFieldProps } from "./fields/types";

export type TypeCustomFields = "checkbox" | "text" | "custom" | string

type FieldPropsMap = {
    checkbox: CheckboxFieldProps
    text: TextFieldProps
    customField: BaseFieldProps
}

export const customFieldComponents: {
    [K in keyof FieldPropsMap]: React.FC<FieldPropsMap[K]>
} & Record<string, React.FC<BaseFieldProps>> = {
    text: FormFieldText,
    checkbox: FormFieldBoolean,
    customField: FormFieldCustom
}

export {
    generateFormChildren as generateFieldsWithSchemaZod,
    generateDescribe
}
export type { CustomFieldRender }
