

export interface RadioNodesProps {
    id: string
    rx: number
    tx: number
    type: RadioAnalogProps
}

interface RadioAnalogProps {
    sql: "CSQ" | "TPL" | "DPL"
    encoder?: number
    decoder?: number
}