import { Save } from "lucide-react"
import { Button } from "../ui/button"
import { Node } from "@xyflow/react"


interface PanelCustomControlProps {
    onSave: (data: any) => void
    nodes: Node[]
}
const PanelCustomControl = ({ onSave }: PanelCustomControlProps) => {
    return (
        <>
            <Button variant='outline' onClick={onSave}>
                <Save />
            </Button>
        </>
    )
}

export { PanelCustomControl }