'use client'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCards } from "@/features/card/hooks/hook.cards"
import { ChevronsDown, ChevronsUp, Search } from "lucide-react"
import { useMemo, HTMLAttributes } from "react"

export interface HeaderContainerProps extends HTMLAttributes<HTMLDivElement> {
    availableGroups?: string[]
    activeGroupFilter?: string | null
    collapseAll?: boolean
}

export const HeaderContainer = <T,>({ availableGroups, children, ...props }: HeaderContainerProps) => {

    const { cards, setActiveGroupField, sample, search, setSearch, collapseAllGroups, expandAllGroups } = useCards()

    const groups = useMemo(() => {
        const src = cards.length ? cards[0] : undefined
        if (!src) return [] as string[]
        return Object.keys(src).filter(k => {
            const v = (src as any)[k]
            return typeof v === 'string' || typeof v === 'number'
        })
    }, [sample, cards])

    const options = availableGroups ?? groups
    // const options

    return (
        <div
            {...props}
            className="flex flex-col gap-1 p-1 rounded-xl"
        >
            <div className="flex">
                <Input
                    placeholder="Buscar..."
                    value={search}
                    onChange={(e) => { setSearch(() => e.target.value) }}
                />
            </div>

            <div className="flex gap-2 justify-end">
                <Select
                    onValueChange={(value) => {
                        setActiveGroupField?.(value)
                    }}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Agrupar por?" />
                    </SelectTrigger>
                    <SelectContent>
                        {options.map((item, index) => (
                            <SelectItem value={item} key={item}>{item}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={expandAllGroups}
                    className="flex items-center gap-1"
                >
                    <ChevronsDown className="h-4 w-4" />
                    Expandir Tudo
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={collapseAllGroups}
                    className="flex items-center gap-1"
                >
                    <ChevronsUp className="h-4 w-4" />
                    Recolher Tudo
                </Button>
            </div>
            {children}
        </div>
    )
}