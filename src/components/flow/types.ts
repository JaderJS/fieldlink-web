

export interface NodeDataProps extends Record<string, unknown> {
    label: string
    rx: number
    tx: number
    type: RadioAnalogProps
}


interface RadioAnalogProps {
    sql: "CSQ" | "TPL" | "DPL"
    encoder?: number
    decoder?: number
}

export interface PortableNodeProps extends Record<string, unknown> {
    label: string
    status: 'tx' | 'rx' | 'idle'
    rx: number
    tx: number
    type: RadioAnalogProps
}