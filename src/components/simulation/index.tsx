import { useState } from "react"
import { RadioNodesProps } from "./types"

const Simulation = () => {

    const initialRadioNodes: RadioNodesProps[] = [
        { id: "1", rx: 100, tx: 100, type: { sql: "CSQ" } },
        { id: "2", rx: 100, tx: 100, type: { sql: "CSQ" } },
    ]

    const [properties, setProperties] = useState<RadioNodesProps[]>()

    return (
        <>

        </>
    )
}