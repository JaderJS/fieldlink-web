
import { PDFDownloadLink, Page, Text, View, Document, StyleSheet } from "@react-pdf/renderer"
import { styles } from "./styles";
import { Client } from "@/functions/clients";


interface SaleProps {
    client: ClientProps
    type: 'Orçamento' | 'Venda' | 'Orçamento e Venda'
    itens: ItemProps[]
    otherValues: OtherValueProps[]
}

interface ClientProps {
    id: number
    property: string
    gerent: string
    town: string
    state: string
    cnpj: string
}

interface OtherValueProps {
    name: string
    value: number
}

interface ItemProps {
    qtd: string
    desc: string
    unit: 'qtd' | 'm'
    total: number
}

const items = [
    { qtd: '1.0', desc: 'Repetidora VHF 10W', unit: 6850, total: 6850 },
    { qtd: '1.0', desc: 'Antena colinear VHF 2 elementos + suporte tilt mecânico', unit: 3243.4, total: 3243.4 },
    { qtd: '1.0', desc: 'Painel solar + controlador de carga', unit: 1528.3, total: 1528.3 },
    { qtd: '1.0', desc: 'Caixa externa telecom', unit: 650, total: 650 },
    { qtd: '1.0', desc: 'Bateria 80Ah', unit: 860, total: 860 },
    { qtd: '15 m', desc: 'Cabo coaxial RG21X', unit: 40, total: 600 },
    { qtd: '2.0', desc: 'Conector cabo coaxial RGXXX', unit: 90, total: 180 },
    { qtd: '1.0', desc: "Miscelenea (pigtail's + fios + borns + ...+ aksdkansdknajndjkansjldnnj)", unit: 150, total: 150 },
    { qtd: '1.0', desc: "Miscelenea (pigtail's + fios + borns + ...)", unit: 150, total: 150 },
];


const totalProdutos = items.reduce((sum, item) => sum + item.total, 0);
const maoDeObra = 2100;
const valorTotal = totalProdutos + maoDeObra;

export const Nf = ({ sale }: { sale?: SaleProps }) => {
    return (
        <Document>
            <Page size="A4" style={styles.page}>
                <Text style={styles.title}>Link Network</Text>

                <View style={styles.header}>
                    <Text>Link Network   42.244.637/0001-73</Text>
                    <Text>Soluções em rádio comunicação</Text>
                    <Text>Colider-MT</Text>
                </View>

                <View style={{ marginBottom: 10, borderBottomWidth: 1, paddingBottom: 6 }}>
                    <View style={styles.sectionRow}>
                        <Text><Text style={styles.bold}>Propriedade:</Text> Fazenda Figueira</Text>
                        <Text><Text style={styles.bold}>CNPJ:</Text> 00.000.000/0000-00</Text>
                    </View>
                    <View style={styles.sectionRow}>
                        <Text><Text style={styles.bold}>Cliente:</Text> Fazenda Figueira</Text>
                        <Text><Text style={styles.bold}>Cidade:</Text> Colider</Text>
                        <Text><Text style={styles.bold}>Estado:</Text> MT</Text>
                    </View>
                    <Text style={{ marginTop: 6 }}>Natureza da operação: Orçamento</Text>
                </View>

                <View style={styles.table}>
                    <View style={[styles.tableRow, { backgroundColor: '#eee' }]}>
                        <Text style={[styles.cell, styles.columnQtd]}>Qtd</Text>
                        <Text style={[styles.cell, styles.columnDesc]}>Descrição</Text>
                        <Text style={[styles.cell, styles.columnUnit]}>Valor unitário</Text>
                        <Text style={[styles.cell, styles.columnTotal, styles.noBorderRight]}>Valor parcial</Text>
                    </View>
                    {items.map((item, idx) => (
                        <View style={styles.tableRow} key={idx}>
                            <Text style={[styles.cell, styles.columnQtd]}>{item.qtd}</Text>
                            <Text style={[styles.cell, styles.columnDesc]}>{item.desc}</Text>
                            <Text style={[styles.cell, styles.columnUnit]}>R${item.unit.toFixed(2)}</Text>
                            <Text style={[styles.cell, styles.columnTotal, styles.noBorderRight]}>
                                R${item.total.toFixed(2)}
                            </Text>
                        </View>
                    ))}
                </View>

                <View style={styles.totalLine}>
                    <Text>Mão de obra .............................................................</Text>
                    <Text>R$ {maoDeObra.toFixed(2)}</Text>
                </View>

                <View style={styles.totalLine}>
                    <Text>Valor total ............................................................</Text>
                    <Text>R$ {valorTotal.toFixed(2)}</Text>
                </View>

                <Text style={{ marginTop: 30 }}>{new Date().toLocaleDateString('pt-BR', { year: 'numeric', month: 'long', weekday: 'long' })}</Text>

                <View style={{ marginTop: 30, textAlign: 'right' }}>
                    <Text>Link Network</Text>
                    <Text style={{ fontSize: 8, marginTop: 2 }}>666aa323-570b-43b6-8c12-6c89c95d7769</Text>
                </View>
            </Page>

        </Document>
    )
}