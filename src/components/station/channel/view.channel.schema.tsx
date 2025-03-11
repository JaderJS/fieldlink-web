import { QUERY_KEY } from "@/core/keys"
import { getChannelsSchema } from "@/functions/channels"
import { useQuery } from "@tanstack/react-query"
import { usePathname } from "next/navigation"
import { UpsertChannelsAnalog } from "./upsert.channel.analog"
import { UpsertChannelSchema } from "./upsert.channel.schema"

const ViewChannelSchema = () => {
    const stationId = Number(usePathname().split("/")[2])

    const { data } = useQuery({
        queryKey: [QUERY_KEY.adm.getChannelsSchema, { stationId }],
        queryFn: getChannelsSchema,
        select: data => data.channelsSchema
    })


    return (
        <>
            {data?.map((channelSchema) => (
                <div key={channelSchema.id} className="w-full border rounded-lg p-6 flex justify-between items-center">
                    <span>{channelSchema.title}</span>
                    <UpsertChannelSchema channelSchema={channelSchema} />
                    <UpsertChannelsAnalog channelSchema={channelSchema}/>
                </div>
            ))}
        </>
    )
}

export { ViewChannelSchema }