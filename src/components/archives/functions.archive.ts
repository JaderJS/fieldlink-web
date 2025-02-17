import { z } from "zod"

export const upsertArchiveSchema = z.object({
    cuid: z.string().optional(),
    title: z.string({ message: 'Escreva um nome para o arquivo' }).min(3, { message: 'O nome para o arquivo deve conter ao meno três caracteres' }),
    file: z.instanceof(File, { message: 'Por favor, selecione um arquivo' }).refine((file) => file.size > 0, { message: 'Por favor, selecione um arquivo' })
})

export type UpsertArchiveSchema = z.infer<typeof upsertArchiveSchema>

// export const DEFAULT: UpsertArchiveSchema = {
//     title: "Novo arquivo",
// }