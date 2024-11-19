import { FlowRadioPP } from "@/components/flow/radio-pp";
import { ReactFlowProvider } from "@xyflow/react";

export default function Draw() {
    return (
        <main className="flex-1">
            <ReactFlowProvider>
                <FlowRadioPP />
            </ReactFlowProvider>
        </main>
    )
}