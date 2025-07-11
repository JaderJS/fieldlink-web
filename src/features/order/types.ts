interface Order {
    id: number
    title: string
    clientId: number
    status: "INIT" | "PROCESS" | "FINISHED"
    total: number

    works: {
        id: number
        total: number
        docCuid?: string
        orderId: number
        sales: Sale[]
    }[],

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