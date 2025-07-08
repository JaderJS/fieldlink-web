interface Order {
    id: number
    title: string
    status: "INIT" | "PROCESS" | "FINISHED"
    total: number

    works: {
        id: number
        total: number
        orderId: number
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