'use client'
import { Column } from "@/components/kanban/types";
import { UpsertService } from "@/components/services/upsert.services";
import { ViewServices } from "@/components/services/view.services";
import { UniqueIdentifier } from "@dnd-kit/core";
import { faker } from "@faker-js/faker";
import { useState } from "react";

export default function Services() {


    return (
        <main className="flex-1 p-12">
            <ViewServices/>
            {/* <KanbanBoard data={data} onChange={console.log} /> */}
        </main>
    )
}