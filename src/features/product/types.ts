interface Product {
    id: number
    name: string
    pictureUrl?: string
    price: number
    cost: number
    // discountType: "NONE" | "PERCENT" | "AMOUNT"
    // discountValue: number
    stock: number
    // categoryId: number
    unity: "und" | "m" | "l" | "g"
    // createdAt: Date
    // updatedAt: Date
    // createCuid: string
    // updatedCuid: string
    histories: HistoryProduct[]
    categories: CategoryProduct[]
    salesOnProduct: {
        saleId: number
        productId: number
        quantity: number
        price: number
        product: Product
    }[]
}

interface HistoryProduct {
    id: number
    productId: number
    price: number
    cost: number
    stock: number
    createdAt: Date
}

interface CategoryProduct {
    id: number
    name: string
}

type ProductWithOptionalOrder = Omit<Product, 'salesOnProduct' | 'categories' | 'histories' | 'unity'> & Partial<{ order: { price: number, quantity: number } }>
