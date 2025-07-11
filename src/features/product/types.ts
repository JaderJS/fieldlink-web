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
    // unity: "UND" | "m" | "l" | "g"
    // createdAt: Date
    // updatedAt: Date
    // createCuid: string
    // updatedCuid: string
    salesOnProduct: {
        saleId: number
        productId: number
        quantity: number
        price: number
        product: Product
    }[]
}

type ProductWithOptionalOrder = Omit<Product, 'salesOnProduct'> & Partial<{ order: { price: number, quantity: number } }>
