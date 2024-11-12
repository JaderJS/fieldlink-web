import { BaseEdge, Edge, EdgeProps, getSimpleBezierPath } from "@xyflow/react"

interface CustomDataEdge extends Record<string, unknown> {
    isSend?: boolean
}

interface CustomEdgeProps extends EdgeProps<Edge<CustomDataEdge>> { }


const CustomEdge = ({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, ...props }: CustomEdgeProps) => {
    const [edgePath] = getSimpleBezierPath({ sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition })

    const isSend = props.data?.isSend ? true : false

    return (
        <>
            <BaseEdge id={id} path={edgePath} />
            {isSend && <circle r="5" fill="#f58611">
                <animateMotion dur="1s" repeatCount="indefinite" path={edgePath} >
                    <mpath href={`#${edgePath}`} />
                </animateMotion>
            </circle>}
        </>
    )
}

export { CustomEdge } 