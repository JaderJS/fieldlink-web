import { Position, type Node } from "@xyflow/react"
import { NodeDataProps, PortableNodeProps } from "./types"

const nodeDefault: Node<PortableNodeProps> = {
    id: '0',
    type:'portable',
    data: { label: 'default', rx: 100, tx: 100, status: 'idle', type: { sql: "CSQ" } },
    position: { x: 0, y: 0 },
    style: {
        rotate: '90',
        borderRadius: '100%',
        backgroundColor: '#fff',
        width: 50,
        height: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    }
}

const generateStarPosition = (points: number, radius: number): { x: number, y: number }[] => {
    const positions = []

    for (let i = 0; i < points; i++) {
        const angle = (2 * Math.PI * i) / points
        const x = Math.round(radius * Math.cos(angle) * 100) / 100
        const y = Math.round(radius * Math.sin(angle) * 100) / 100
        positions.push({ x, y })
    }

    return positions
}

const generateNodesInStar = (points: number, radius: number): Node<PortableNodeProps>[] => {
    const nodes = generateStarPosition(points, radius).map((position, index) => ({ ...nodeDefault, id: `${index}`, position, type: 'portable' }))
    return nodes
}

export { nodeDefault, generateNodesInStar }