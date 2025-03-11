import { z } from "zod";

const DEFAULT_CONTENT = '<p>Caso necessário insira aqui informações úteis</p>'

export const upsertChannelSchema_ = z.object({
    id: z.coerce.number().optional(),
    title: z.string(),
    content: z.string().default(DEFAULT_CONTENT),
    equipmentsIds: z.array(z.coerce.number())
})

export type UpsertChannelSchema_ = z.infer<typeof upsertChannelSchema_>

export const upsertChannelAnalog = z.object({
    channelSchemaId: z.coerce.number().optional(),
    stationId: z.coerce.number(),
    order: z.coerce.number()
})

export type UpsertChannelAnalog = z.infer<typeof upsertChannelAnalog>