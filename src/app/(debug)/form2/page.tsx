'use client'
import Image from "next/image";
import { Inter } from "next/font/google";
import MultiStepForm, { MultiStepFormRef, } from "@/features/form/components/multi.step.form";
import { z } from "zod";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef } from "react";
import { ReusableForm, ReusableFormRef } from "@/features/form/components/reusable.form";
import { generateFieldsWithSchemaZod, CustomFieldRender, generateDescribe } from "@/features/form/components/builder/index"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const schema = z.object({
    name: z.string().describe(JSON.stringify({ label: "Nome", showLabel: true, description: "Nome do meliante" })),
    contact: z.object({
        phone: z.string(),
    }),
    isEmail: z.boolean().describe(JSON.stringify({ label: "Tem algum email?", description: "Insira aqui seu melhor email" })),
    email: z.string().email(),
    age: z.coerce.number(),
    supplierId: z.coerce.number(),
    mapId: z.coerce.number(),
    contacts: z.array(z.object({
        type: z.string(),
        value: z.coerce.string().min(0),
    })),
})

type FormValues = z.infer<typeof schema>

export default function PageForm2() {
    const methods = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: {
            "name": "jader",
            age: 0,
            contact: {
                phone: ""
            },
            "email": "jader.jader55@gmail.com",
            "supplierId": 2,
            "mapId": 2,
            "contacts": [
                {
                    "type": "123",
                    "value": "123"
                },
                {
                    "type": "Jader",
                    "value": "78"
                }
            ]
        }
    })

    const formRef = useRef<ReusableFormRef>(null);

    const suppliers = [{ id: 0, name: "Jader" }, { id: 1, name: "Mariah" }, { id: 2, name: "Teste" }]

    const customRender: CustomFieldRender = {
        supplierId: ({ field }) => (
            <Select
                value={String(field.value)}
                onValueChange={(value) => {
                    field.onChange(value)
                    methods.handleSubmit(formRef.current?.submit!)()
                }}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Selecione um fornecedor" />
                </SelectTrigger>
                <SelectContent>
                    {suppliers.map(s => (
                        <SelectItem key={s.id} value={String(s.id)}>
                            {s.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        ),
        mapId: ({ field }) => (
            <select
                {...field}
                className="p-2 rounded w-full"
                onBlur={() => methods.handleSubmit(formRef.current?.submit!)()}
            >
                <option value="">Selecione um Mapa</option>
                {suppliers.map(s => (
                    <option key={s.id} value={s.id}>
                        {s.name}
                    </option>
                ))}
            </select>
        ),
    }

    const children = generateFieldsWithSchemaZod({ schema, methods, formRef: formRef!, customRender })

    const handleSubmit = (data: FormValues) => {
        console.log(data)
    }

    return (
        <div className="p-4">
            <ReusableForm
                schema={schema}
                methods={methods}
                children={children}
                onSubmit={handleSubmit}
                ref={formRef}
            />
        </div>
    )
}