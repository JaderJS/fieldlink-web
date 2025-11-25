// src/features/order/report/RichTextPDF.tsx
import React from "react"
import { View } from "@react-pdf/renderer"
import { renderTiptapJSON } from "./helpers/render.tiptap"

export default function RichTextPDF({ content }: { content: any }) {
    return <View>{renderTiptapJSON(content)}</View>
}
