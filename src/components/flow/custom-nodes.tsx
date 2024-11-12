import { Handle, Node, Position, NodeProps } from "@xyflow/react"
import { Button } from "../ui/button"
import { Attributes, MouseEventHandler, useCallback, useState } from "react"
import {  NodeDataProps } from "./types"

export type CounterNode = Node<
    {
        label: string
        rx: number
        tx: number
        type: any
    },
    'counter'
>;

const CustomNode = ({ data }: NodeProps<CounterNode>) => {

    const onClick = useCallback((evt: any) => {
        console.log(evt)
    }, [])


    return (
        <div className="border-1 rounded-sm p-3 h-24 w-24 flex justify-start items-end bg-emerald-300">
            <Handle type="target" position={Position.Top} />
            <Handle type="source" position={Position.Top} id="a" />
            <p>{ }</p>
            <Button size="sm" id="btn" className="nodrag" onClick={onClick}>PTT</Button>
        </div>
    )
}


export default CustomNode 
