import { Handle, NodeProps, Position, Node } from "@xyflow/react"
import { PortableNodeProps } from "./types"
import { Button } from "../ui/button"
import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { ArrowUp } from "lucide-react"
import { GearIcon } from "@radix-ui/react-icons"


export interface OnChangePortableProps {
    nodeId: string
    newData: Partial<PortableNodeProps>
}
interface PortableNodeProps_ extends NodeProps<Node<PortableNodeProps>> {
    onChange: ({ nodeId, newData }: OnChangePortableProps) => void
}


const PortableNode = ({ id, data, onChange, ...props }: PortableNodeProps_) => {

    const startTX = () => {
        onChange({ nodeId: id, newData: { rx: 105, tx: 105, status: 'tx' } })
    }

    const stopTX = () => {
        onChange({ nodeId: id, newData: { rx: 105, tx: 105, status: 'idle' } })
    }

    return (
        <div className="relative">
            <span className="absolute -left-1 -bottom-2 bg-foreground h-8 w-2 rounded-t-sm" />

            <Handle type="target" position={Position.Top} />
            <Handle type="source" position={Position.Left} id="a" />
            <div className={
                cn(data.status === 'idle' && 'bg-emerald-500',
                    data.status === 'rx' && 'bg-orange-300',
                    data.status === 'tx' && 'bg-red-500',
                    "absolute -bottom-18 -left-5 h-20 w-14  flex flex-col justify-center items-center rounded-sm")}
            >
                <div className="p-3 bg-zinc-100 rounded-sm">
                    <p className="text-[0.5rem]">RX:{data.rx}</p>
                    <p className="text-[0.5rem]">TX:{data.tx}</p>
                    <p className="text-[0.4rem]">{data.type.sql}</p>
                </div>
                <div className="flex gap-1">
                    <Button
                        className="h-2 w-2 text-[0.5rem] nodrag"
                        onMouseDown={() => startTX()}
                        onMouseUp={() => stopTX()}
                        onMouseLeave={() => stopTX()}
                    >PTT</Button>
                    <Button variant="ghost" size="icon" className="h-4 w-4"><GearIcon className="h-1 w-1" /></Button>
                </div>
            </div>
        </div>
    )
}

export default PortableNode