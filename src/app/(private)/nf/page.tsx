'use client'
import { NfForm } from "@/components/nf/form/form";
import { Nf } from "@/components/nf/nf";
import { PDFDownloadLink, PDFViewer } from "@react-pdf/renderer";

export default function Page() {
    return (
        <>
            <NfForm />
        </>
    )
}

// <PDFViewer style={{ width: '100%', height: '100vh' }}>
//     <Nf />
// </PDFViewer>
// <PDFDownloadLink document={<Nf />} fileName="nf.pdf">
//     {({ loading }) => (loading ? 'Carregando PDF...' : 'Baixar orçamento')}
// </PDFDownloadLink>