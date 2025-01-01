'use client'
import { KanbanBoard } from "@/components/kanban/board";
import { Column } from "@/components/kanban/types";
import { UpsertService } from "@/components/services/upsert.services";
import { UniqueIdentifier } from "@dnd-kit/core";
import { faker } from "@faker-js/faker";
import { useState } from "react";

interface Data extends Omit<Column, 'items'> {
    order: number
    disabledAddNewItem?: boolean
    items: {
        id: UniqueIdentifier,
        title: string,
        content?: string,
    }[]
}

export default function Services() {

  

    return (
        <main className="flex-1 p-12">
            {/* <UpsertService /> */}
            {/* <KanbanBoard data={data} onChange={console.log} /> */}
        </main>
    )
}