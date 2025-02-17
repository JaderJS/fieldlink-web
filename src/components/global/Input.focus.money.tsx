import { ChangeEvent, useEffect, useState } from "react"
import { Input } from "../ui/input"
import { formatToBRL } from "../utils"
import { cn } from "@/lib/utils"

const InputFocusMoney = ({ value, className, onChange }: { value: number, className?: string, onChange?: (e: ChangeEvent<HTMLInputElement>) => void }) => {

    const [isEditing, setIsEditing] = useState<boolean>(false)
    const [value_, setValue_] = useState<number>(value ?? 0)

    const change = (e: ChangeEvent<HTMLInputElement>) => {
        setValue_(Number(e.target.value))
        onChange?.(e)
    }
    return (
        <>
            <div className={cn("text-yellow-500", className)} onClick={() => setIsEditing(true)}>
                {isEditing && <Input className="max-w-sm" type="number" autoFocus value={value_} onChange={change} onBlur={() => setIsEditing(false)} />}
                {!isEditing && <span className="max-w-sm">{formatToBRL(value ?? 0)}</span>}
            </div>
        </>
    )
}

export { InputFocusMoney }
