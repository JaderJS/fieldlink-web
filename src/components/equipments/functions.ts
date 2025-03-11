import { z } from "zod";

export const upsertEquipmentSchema = z.object({
    id: z.coerce.number().optional(),
    sn: z.string(),
    nickname: z.string(),
    identifier: z.coerce.number(),
    insertInStations: z.array(z.coerce.number()),
    productId: z.coerce.number(),
    channelsSchema: z.array(z.coerce.number())
})

export type UpsertEquipmentSchema = z.infer<typeof upsertEquipmentSchema>

export const upsertChannelSchema = z.object({
    id: z.coerce.number().optional(),
    type: z.enum(["digital", 'analog']),
    title: z.string(),
    content: z.string(),
    channelSchema: z.union([z.object({
        channelSchemaId: z.coerce.number().optional(),
        slot: z.coerce.number(),
        groupId: z.coerce.number(),
        stationId: z.coerce.number(),
        order: z.coerce.number(),
    }), z.object({
        channelSchemaId: z.coerce.number().optional(),
        stationId: z.coerce.number(),
        order: z.coerce.number(),
    })])
})

export type UpsertChannelSchema = z.infer<typeof upsertChannelSchema>