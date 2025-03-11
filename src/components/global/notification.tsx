'use client'

import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { Bell, BellDot, DollarSign, Dot, Link as LinkIcon, SpellCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Action, Notification as NotificationComponent, NotificationDate, NotificationIcon, NotificationActions, NotificationContent } from "../notification/notification";
import { useQuery } from "@tanstack/react-query";
import { QUERY_KEY } from "@/core/keys";
import { getNotification } from "@/functions/notification";
import Link from "next/link";

const Notification = () => {

    const { data } = useQuery({
        queryKey: [QUERY_KEY.getNotifications],
        queryFn: getNotification,
        select: data => data.notifications
    })


    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full p-6">
                    {data?.length === 0 ?
                        <Bell className="w-10 h-10 scale-150" /> :
                        <BellDot className="w-10 h-10 scale-150" />
                    }
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="p-6">
                <DropdownMenuLabel >Notificações</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {data?.map(({ title, fromAt, description, link }, index) => (
                    <NotificationComponent key={index}>
                        <NotificationContent>
                            <NotificationIcon icon={DollarSign} />
                            <div className="flex flex-col">
                                <span className="truncate text-sm w-40">{title}</span>
                                <span className="truncate text-xs w-40">{description}</span>
                            </div>
                            <NotificationActions>
                                {link && <Link href={link}><Action icon={LinkIcon} /></Link>}
                            </NotificationActions>
                        </NotificationContent>
                        <NotificationDate date={fromAt} />
                    </NotificationComponent>
                ))}
                <Button variant="link" className="self-center">Ver mais</Button>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export { Notification }