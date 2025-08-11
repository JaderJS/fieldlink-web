interface Cart {
    id: number
    total: number
    supplierId: number
    createdAt: Date
    productsOnCart: {
        cartId: number
        productId: number
        price: number
        quantity: number
        cart: Cart
        product: Product
    }[]
    otherValues: OtherValue[]
    transactions: Transaction[]
    supplier: {
        id: number,
        name: string
    }
}

interface OtherValue {
    id: number
    name: string
    price: number
}