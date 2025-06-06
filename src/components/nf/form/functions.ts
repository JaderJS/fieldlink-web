import { z } from "zod";

export const nfSchema = z.object({
    client: z.object({
        id: z.number(),
        property: z.string(),
        gerent: z.string(),
        town: z.string(),
        state: z.string(),
        cnpj: z.string(),
    }),
    type: z.enum(['Orçamento', 'Venda', 'Orçamento e Venda']),
    itens: z.array(z.object({
        qtd: z.string(),
        desc: z.string(),
        unit: z.enum(['qtd', 'm']),
        total: z.number(),
    })),
    otherValues: z.array(z.object({
        name: z.string(),
        value: z.number(),
    })),
})

export type NfSchema = z.infer<typeof nfSchema>