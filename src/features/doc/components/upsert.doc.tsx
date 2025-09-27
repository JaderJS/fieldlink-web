'use client'

import { Input } from "@/components/ui/input";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useDoc } from "../hooks/useDoc";
import { EditorProvider } from "@/features/newEditor/providers/editor.provider";
import { Editor } from "@tiptap/core";
import { EditorBubbleMenu, EditorNodeText } from "@/features/newEditor/components/bubble.menu";
import { EditorSelector } from "@/features/newEditor/components/selector";
import { EditorFloatingMenu, EditorFormatBold, EditorLinkSelector, EditorNodeHeading1, EditorNodeTable } from "@/features/newEditor/components/floating.menu";
import { debounce, throttle } from "lodash"
import { EditorTableColumnAfter, EditorTableColumnBefore, EditorTableColumnDelete, EditorTableColumnMenu, EditorTableDelete, EditorTableFix, EditorTableGlobalMenu, EditorTableHeaderColumnToggle, EditorTableHeaderRowToggle, EditorTableMenu, EditorTableMergeCells, EditorTableRowAfter, EditorTableRowBefore, EditorTableRowDelete, EditorTableRowMenu, EditorTableSplitCell } from "@/features/newEditor/components/table/table";
import { useUpsertDoc } from "../hooks/useUpsertDoc";

export const UpsertDoc = ({ doc }: { doc: Pick<Doc, "cuid"> }) => {

    const { data } = useDoc({ cuid: doc.cuid })
    const { mutate } = useUpsertDoc()

    const handleSave = ({ editor }: { editor: Editor }) => {
        mutate({
            ...doc,
            ...data,
            title: data?.title || "",
            content: editor.getJSON()
        })
        toast.success("Salvando documento...")
    }

    const handleContent = ({ editor }: { editor: Editor }) => {
        handleSaveWithDebounce({ editor })
        handleSaveWithThrottle({ editor })
    }

    const handleSaveWithDebounce = useMemo(() => debounce(handleSave, 10000), [data, doc])
    const handleSaveWithThrottle = useMemo(() => throttle(handleSave, 60000), [data, doc])

    return (
        <div className="flex flex-col gap-y-2">
            {data && <Input
                className="text-xl border-none focus:outline-hidden focus:ring-0 focus:border-transparent bg-transparent shadow-none focus:shadow-none"
                onBlur={(e) => mutate({ ...data, title: e.target.value })}
                defaultValue={data.title}
            />
            }
            {data?.content && <EditorProvider
                className="h-full w-full overflow-y-auto rounded-lg border bg-background p-4"
                onUpdate={handleContent}
                content={data.content}
            >
                <EditorFloatingMenu>
                    <EditorNodeHeading1 hideName />
                    <EditorNodeTable hideName />
                    <EditorFormatBold hideName />
                </EditorFloatingMenu>
                <EditorBubbleMenu>
                    <EditorSelector title="text">
                        <EditorNodeText />
                        <EditorNodeHeading1 />
                    </EditorSelector>
                    <EditorLinkSelector />
                </EditorBubbleMenu>
                <EditorTableMenu>
                    <EditorTableColumnMenu>
                        <EditorTableColumnBefore />
                        <EditorTableColumnAfter />
                        <EditorTableColumnDelete />
                    </EditorTableColumnMenu>
                    <EditorTableRowMenu>
                        <EditorTableRowBefore />
                        <EditorTableRowAfter />
                        <EditorTableRowDelete />
                    </EditorTableRowMenu>
                    <EditorTableGlobalMenu>
                        <EditorTableHeaderColumnToggle />
                        <EditorTableHeaderRowToggle />
                        <EditorTableDelete />
                        <EditorTableMergeCells />
                        <EditorTableSplitCell />
                        <EditorTableFix />
                    </EditorTableGlobalMenu>
                </EditorTableMenu>
            </EditorProvider>}
        </div>
    )
}