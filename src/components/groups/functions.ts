import { z } from "zod";

export const upsertGroupSchema = z.object({
    id: z.coerce.number().optional(),
    title: z.string().min(3),
    type: z.enum(['group', 'private', 'all']),
    identifier: z.coerce.number(),
    stationId: z.coerce.number().optional()
})

export type UpsertGroupSchema = z.infer<typeof upsertGroupSchema>