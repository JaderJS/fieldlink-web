import { Period } from "@/functions/period"
import { Transaction } from "@/functions/transactions"
import { formatToBRL } from "@/functions/utils"
import { ShoppingBag } from "lucide-react"
import Select, { components, MultiValueProps, OptionProps } from "react-select"
import { useTheme } from "next-themes"
import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface Option {
    value: string
    label: string
    icon: React.JSX.Element
    money: number
    period: Period
}

const CustomOption = (props: OptionProps<Option>) => {
    return (
        <components.Option {...props}>
            <Card className="w-[200px]">
                <CardHeader>
                    <CardTitle>{props.data.label}</CardTitle>
                    <CardDescription>{props.data.money}</CardDescription>
                </CardHeader>
                <CardContent>
                    {props.data.icon}
                </CardContent>
            </Card>
        </components.Option>
    )
}

const CustomMultiValue = (props: any) => {
    return (
        <components.MultiValue {...props}>
            <Card>
                <CardHeader>
                    <CardTitle>{props.data.label}</CardTitle>
                    <CardDescription>{props.data.money}</CardDescription>
                </CardHeader>
                <CardContent>
                    {props.data.icon}
                </CardContent>
            </Card>
        </components.MultiValue>
    )
}


// Componente
export const SelectLinkTransactions = ({ transactions }: { transactions: Transaction[] }) => {
    const { theme } = useTheme()

    const options = transactions?.map(({ id, value, title, fromAt, period }) => ({
        value: `${id}`,
        label: title,
        icon: <ShoppingBag />,
        money: value,
        period,
    })) || []
    
    //#0F1629 muted
    //#030711 background
    //#E1E7EF Foreground

    return (
        <Select
            options={options}
            isSearchable
            isMulti
            classNamePrefix={"react-select"}
            components={{ Option: CustomOption, MultiValue: CustomMultiValue }}
            theme={(base) => ({
                ...base,
                borderRadius: 6,
                colors: {
                    ...base.colors,
                    primary: theme === "dark" ? "#030711" : "#FFFFFF",
                    primary25: theme === "dark" ? "#0F1629" : "#FFFFFF",
                    neutral0: theme === "dark" ? "#0F1629" : "#FFFFFF",
                    neutral80: theme === "dark" ? "#0F1629" : "#FFFFFF",
                },
            })}
            // classNames={{
            //     control: () =>
            //         theme === "dark"
            //             ? "bg-background text-white border-gray-600"
            //             : "bg-background text-black border-gray-300",
            //     menu: () =>
            //         theme === "dark"
            //             ? "bg-background text-white"
            //             : "bg-background text-black",
            //     option: ({ isFocused }) =>
            //         `px-2 py-1 ${isFocused ? "bg-background text-white" : ""}`,
            //     multiValue: () =>
            //         theme === "dark"
            //             ? "bg-background text-white"
            //             : "bg-background text-black",
            // }}
        />
    )
}
