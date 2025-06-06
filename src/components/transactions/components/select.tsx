import { Period } from "@/functions/period"
import { Transaction } from "@/functions/transactions"
import { formatToBRL } from "@/functions/utils"
import { ShoppingBag } from "lucide-react"
import Select, { components, MultiValueProps, OptionProps } from "react-select"
import { useTheme } from "next-themes"
import React, { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

type Props = {
    transactions: Transaction[]
    onLink?: (fromId: string, toId: string) => void
}

export const SelectLinkTransactions = ({ transactions, onLink }: Props) => {
    const [open, setOpen] = useState(false)
    const [selected, setSelected] = useState<number[]>()

    const handleClick = (id: number) => {
        setSelected((prev) => {
            if (prev?.includes(id)) {
                return prev.filter((item) => item !== id)
            } else {
                return [...(prev || []), id]
            }
        })

    }

    const grouped = transactions.reduce<Record<string, Transaction[]>>((acc, t) => {
        const key = t.period.name
        acc[key] = acc[key] || []
        acc[key].push(t)
        return acc
    }, {})

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">Vincular transações</Button>
            </DialogTrigger>

            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold">Selecione uma transação para vincular</h2>

                    {Object.entries(grouped).map(([periodLabel, list]) => (
                        <div key={periodLabel} className="space-y-2">
                            <h3 className="text-sm font-semibold text-muted-foreground">{periodLabel}</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                                {list.map((t) => (
                                    <Card
                                        key={t.id}
                                        onClick={() => handleClick(t.id)}
                                        className={cn(
                                            "p-3 cursor-pointer border flex flex-col justify-between",
                                            selected?.includes(t.id) && "border-primary bg-primary/10"
                                        )}
                                    >
                                        <div className="flex items-center gap-2 mb-2">
                                            <ShoppingBag className="text-muted-foreground w-4 h-4" />
                                            <p className="text-sm font-medium">{t.title}</p>
                                        </div>
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            {/* <span>{t.fromAt}</span> */}
                                            <span>{formatToBRL(t.value)}</span>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    )
}