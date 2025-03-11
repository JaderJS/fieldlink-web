'use client'

import { getBanksDashboard, getHealth } from "@/functions/dashboard"
import { useQuery } from "@tanstack/react-query"
import { formatToBRL } from "../utils"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "../ui/chart"
import { Bar, BarChart, Line, LineChart, XAxis, YAxis } from "recharts"
import { QUERY_KEY } from "@/core/keys"
import { ViewBanksDashboard } from "./view.banks"

const ViewDashboard = () => {
    const { data } = useQuery({
        queryKey: [QUERY_KEY.adm.getDashBoard],
        queryFn: getHealth
    })

    if (!data) return null

    return (
        <div className="flex flex-wrap gap-3 h-full p-6">
            <div className="aspect-video rounded-xl bg-muted/50 flex flex-1 w-full flex-col justify-center items-center p-3 h-80">Saldo de caixa</div>
            <div className="flex-1 flex w-full flex-col gap-3">
                <div className="flex-1 flex flex-col bg-muted/50 rounded-xl w-full justify-center items-center min-w-[200px]">
                    <span>{formatToBRL(data.total.in)}</span>
                    <span className="text-xs text-muted-foreground">Receita total</span>
                </div>
                <div className="flex-1 flex flex-col bg-muted/50 rounded-xl w-full justify-center items-center">
                    <span>{formatToBRL(data.total.out)}</span>
                    <span className="text-xs text-muted-foreground">Despesas totais</span>
                </div>
            </div>
            <div className="flex-1 flex w-full flex-col flex-wrap gap-3 min-h-40">
                <div className="flex-1 flex flex-col items-center justify-center rounded-xl bg-muted/50">
                    <span>{data?.pmp.toFixed(2)} dias</span>
                    <span className="text-xs text-muted-foreground">Prazo médio de pagamento</span>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center rounded-xl bg-muted/50">
                    <span>{data?.pmr.toFixed(2)} dias</span>
                    <span className="text-xs text-muted-foreground">Prazo médio de recebimento</span>
                </div>
            </div>
            <div className="w-full flex flex-wrap gap-3">
                <div className="aspect-video rounded-xl bg-muted/50 flex w-2/3 min-w-[600px] flex-col justify-center items-center p-3 ">
                    <ViewBanksDashboard />
                </div>
                <div className="aspect-video rounded-xl bg-muted/50 flex flex-1 w-full flex-col justify-evenly items-center p-3 ">
                    <div className="flex flex-col items-center">
                        <span className="text-5xl font-semibold text-emerald-500">{formatToBRL(data?.notBilled.in)}</span>
                        <span className="text-xs text-muted-foreground">Contas a receber</span>
                    </div>
                    <div className="flex flex-col items-center">
                        <span className="text-5xl font-semibold text-red-500">{formatToBRL(data?.notBilled.out)}</span>
                        <span className="text-xs text-muted-foreground">Contas a pagar</span>
                    </div>
                </div>

            </div>
            <div className="w-full">
                <div className="aspect-video rounded-xl bg-muted/50 flex flex-1 w-full flex-col justify-center items-center p-3 min-w-[400px]">
                    <ViewHistoryRevenue data={data.transactionsOnPeriods} />
                    <ViewHistoryAccumulated data={data.transactionsOnPeriods} />
                    Histórico
                </div>
            </div>
        </div>
    )
}

const FlowchartAccumulatedConfig = {
    in: {
        label: "Entrada",
        color: "#2563eb",
    },
    out: {
        label: "Saída",
        color: "#60a5fa",
    },
    acc: {
        label: "Acumulado",
        color: "#60E5fa",
    }
} satisfies ChartConfig

const ViewHistoryAccumulated = ({ data }: { data: any[] }) => {

    return (
        <>
            <ChartContainer config={FlowchartAccumulatedConfig} className="min-h-[400px] w-full">
                <LineChart data={data}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line type="monotone" dataKey="in" stroke="#00ff00" activeDot={{ r: 8 }} />
                    <Line type="monotone" dataKey="out" stroke="#ff0000" />
                    <Line type="monotone" dataKey="acc" stroke="#0000ff" />
                </LineChart>
            </ChartContainer>
        </>
    )
}

const chartConfig = {
    in: {
        label: "Entrada",
        color: "#2563eb",
    },
    out: {
        label: "Saída",
        color: "#60a5fa",
    },
} satisfies ChartConfig

const ViewHistoryRevenue = ({ data }: { data: any[] }) => {


    return (
        <>
            <ChartContainer config={chartConfig} className="min-h-[400px] w-full">
                <BarChart accessibilityLayer data={data}>
                    <XAxis
                        dataKey="month"
                        tickLine={false}
                        tickMargin={10}
                        axisLine={false}
                        tickFormatter={(value) => value.slice(0, 3)}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="in" fill="var(--color-in)" radius={4} />
                    <Bar dataKey="out" fill="var(--color-out)" radius={4} />
                </BarChart>
            </ChartContainer>
        </>
    )
}


export { ViewDashboard }