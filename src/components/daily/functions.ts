import { z } from "zod"

const DEFAULT_CONTENT = '<p>Insira suas informações aqui</p>'

export const upsertDailySchema = z.object({
    id: z.coerce.number().optional(),
    title: z.string(),
    description: z.string().optional(),
    content: z.string().default(DEFAULT_CONTENT),
})

export type UpsertDailySchema = z.infer<typeof upsertDailySchema>

export const DEFAULT: UpsertDailySchema = {
    title: 'Novo diário',
    description: '',
    content: DEFAULT_CONTENT
}