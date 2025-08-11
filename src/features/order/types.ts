interface Order {
    id: number
    title: string
    clientId: number
    status: "INIT" | "PROCESS" | "FINISHED"
    total: number
    discount: number,
    updatedByCuid: string
    updatedAt: Date
    createdAt: Date
    transactions: Transaction[]
    works: {
        id: number
        total: number
        orderId: number
        sales: Sale[]
        otherValues: {
            id: number
            name: string
            price: number
        }[]
        docCuid?: string
        content?: string
    }[],
    otherValues: {
        id: number
        name: string
        price: number
    }[]
    sales: Sale[]
}

interface Sale {
    id: number
    total: number
    createdAt: Date
    orderId: number
    productsOnSale: {
        saleId: number
        productId: number
        price: number
        quantity: number
        product: Product
    }[]
}