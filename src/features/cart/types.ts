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
    supplier: {}
}