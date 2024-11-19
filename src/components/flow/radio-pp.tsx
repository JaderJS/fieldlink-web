'use client'

import {
    ReactFlow,
    Controls,
    Background,
    type Edge,
    type FitViewOptions,
    type DefaultEdgeOptions,
    type EdgeProps,
    type Node,
    BaseEdge,
    useNodesState,
    useEdgesState,
    useReactFlow,
    addEdge,
    Connection,
    useStoreApi,
    getSimpleBezierPath,
    Panel,
    Position,
} from '@xyflow/react'
import { useCallback, useMemo, useRef, useState } from 'react'
import '@xyflow/react/dist/style.css'
import { generateNodesInStar, nodeDefault } from './node'
import CustomNode from './custom-nodes'
import { Button } from '../ui/button'
import PortableNode, { OnChangePortableProps } from './portable-node'
import { CustomEdge } from './edge'
import { PanelCustomControl } from './pannel'
import { Plus } from 'lucide-react'
import { SIMULATION } from '@/constants/simulation'

export const FlowRadioPP = () => {

    const fitViewOptions: FitViewOptions = { padding: 0.5 }
    const defaultEdgeOptions: DefaultEdgeOptions = { animated: true }

    const initialNodes = SIMULATION.POINT_TO_POINT_01.NODES
    // initialNodes.push({ ...nodeDefault, id: "11", data: { ...nodeDefault.data, rx: 110, tx: 110 } })

    // initialNodes.push({ ...nodeDefault, id: "10", data: { ...nodeDefault.data, rx: 110, tx: 110 } })

    const initialEdge: Edge[] = SIMULATION.POINT_TO_POINT_01.EDGES
    const MIN_DISTANCE = 500
    const store = useStoreApi()
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdge)
    const tempEdgesRef = useRef<Edge[]>([])
    const { getInternalNode } = useReactFlow()

    const getClosestEdge = useCallback((node: Node) => {
        const { nodeLookup } = store.getState()
        const internalNode = getInternalNode(node.id)

        if (!internalNode) {
            return []
        }

        const closeNodes = Array.from(nodeLookup.values()).reduce((res: any[], n) => {

            if (n.id !== internalNode?.id) {
                const dx = n.internals.positionAbsolute.x - internalNode.internals.positionAbsolute.x
                const dy = n.internals.positionAbsolute.y - internalNode.internals.positionAbsolute.y
                const d = Math.sqrt(dx * dx + dy * dy)

                if (d < MIN_DISTANCE) {
                    const closeNodeIsSource = n.internals.positionAbsolute.x < internalNode.internals.positionAbsolute.x

                    const sourceNode = closeNodeIsSource ? n : internalNode
                    const targetNode = closeNodeIsSource ? internalNode : n

                    if (sourceNode.data.rx === targetNode.data.tx || sourceNode.data.tx === targetNode.data.rx) {
                        res.push({
                            id: closeNodeIsSource ? `${n.id}-${node.id}` : `${node.id}-${n.id}`,
                            source: closeNodeIsSource ? n.id : node.id,
                            target: closeNodeIsSource ? node.id : n.id,
                        })
                    }
                }
            }
            return res
        }, [])

        return closeNodes

    }, [])

    const onConnect = useCallback((params: Connection) => setEdges((eds) => {
        return (addEdge({ ...params, type: 'animatedSVG' }, eds))
    }), [setEdges])

    const onNodeDrag = useCallback((_: any, node: any) => {
        const closeEdge = getClosestEdge(node) as Edge[]

        setEdges((existingEdges) => {

            const persistentEdges = existingEdges.filter((edge) => edge.className === 'temp' && edge.source !== node.id && edge.target !== node.id)

            const newEdges = closeEdge.reduce((acc: Edge[], edge) => {
                if (!acc.find((existingEdge) => existingEdge.source === edge.source && existingEdge.target === edge.target)) {
                    acc.push({ ...edge, className: 'temp', type: 'animatedSVG' })
                }
                return acc
            }, [])

            tempEdgesRef.current = [...newEdges, ...persistentEdges]

            return [...newEdges, ...persistentEdges]
        })
    }, [getClosestEdge, setEdges])

    const edgeTypes = {
        animatedSVG: CustomEdge,
    }

    const nodeTypes = useMemo(() => ({
        radio_terminal: CustomNode,
        portable: (props: any) => <PortableNode {...props} onChange={change} />
    }), [])

    const change = ({ nodeId, newData }: OnChangePortableProps) => {
        const edges = tempEdgesRef.current

        setNodes((nodes) => {
            const sourceNode = nodes.find((node) => node.id === nodeId)

            if (newData?.status === 'idle') {
                setEdges((edges) => edges.map((edge) => ({ ...edge, data: { ...edge.data, isSend: false } })))
                return nodes.map((node) => ({ ...node, data: { ...node.data, status: 'idle' as 'idle' } }))
            }

            const pp = edges.filter((edge) => edge.target === sourceNode?.id || edge.source === sourceNode?.id)

            setEdges((edges) => {
                const newEdges = edges.map((edge) => {
                    if (edge.target === sourceNode?.id) {
                        return ({ ...edge, source: edge.target, target: edge.source, type: 'animatedSVG', data: { isSend: true } })
                    }
                    if (pp.find((line) => line.id === edge.id)) {
                        return ({ ...edge, data: { isSend: true } })
                    }
                    return edge
                })
                return newEdges
            })

            const newNodes = nodes.map((node) => {

                if (pp.find((edge) => edge.target === node.id || edge.source === node.id)) {
                    if (sourceNode?.id === node.id) {
                        return ({ ...node, data: { ...node.data, status: 'tx' as 'tx' } })
                    }
                    return ({ ...node, data: { ...node.data, status: 'rx' as 'rx' } })
                }

                return node

            })


            return newNodes
        })
    }

    return (
        <div className="h-[600px] w-full lg:p-12 lg:px-64 flex justify-center items-center">
            <ReactFlow
                fitView
                nodes={nodes}
                edges={edges}

                edgeTypes={edgeTypes}
                nodeTypes={nodeTypes}

                defaultEdgeOptions={defaultEdgeOptions}
                fitViewOptions={fitViewOptions}
                panOnDrag={false}

                zoomOnDoubleClick={false}
                zoomOnPinch={false}
                zoomOnScroll={false}

                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onNodeDrag={onNodeDrag}
            >
                <Background />
                {/* <Controls /> */}
                <Panel position='top-left'>
                    <PanelCustomControl nodes={nodes} onSave={() => { console.log("NODES", nodes); console.log("EDGES", edges) }} />
                </Panel>
            </ReactFlow>
        </div>
    );
}