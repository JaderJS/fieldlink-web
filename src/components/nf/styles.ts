import { StyleSheet } from "@react-pdf/renderer"

// Cabeçalho com nome da empresa e CNPJ

// Informações do cliente

// Tabela de itens com quantidade, descrição, valor unitário e total

// Mão de obra e valor total

// Rodapé com data e logo

export const styles = StyleSheet.create({
    page: {
        padding: 40,
        fontSize: 10,
        fontFamily: 'Courier',
    },
    title: {
        fontSize: 12,
        textAlign: 'center',
        marginBottom: 10,
        fontWeight: 'bold',
    },
    header: {
        marginBottom: 10,
    },
    sectionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 2,
    },
    bold: {
        fontWeight: 'bold',
    },
    table: {
        marginTop: 12,
        borderWidth: 1,
        borderColor: '#000',
    },
    tableRow: {
        flexDirection: 'row',
    },
    cell: {
        padding: 4,
        borderRightWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#000',
    },
    noBorderRight: {
        borderRightWidth: 0,
    },
    columnQtd: { width: '10%' },
    columnDesc: { width: '50%' },
    columnUnit: { width: '20%' },
    columnTotal: { width: '20%' },
    footer: {
        marginTop: 20,
        textAlign: 'left',
    },
    totalLine: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        fontWeight: 'bold',
    },
})