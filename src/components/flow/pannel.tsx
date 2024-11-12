import { Save } from "lucide-react"
import { Button } from "../ui/button"


interface PanelCustomControlProps {
    onSave: (data: any) => void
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