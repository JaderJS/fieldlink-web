import { randomInt } from "node:crypto"
import { SaleSchema, UpsertOrderSchema } from "../schema/upsert.schema"

export const DEFAULT: UpsertOrderSchema = {
    title: "Nova ordem",
    discount: 0,
    transactions: [{
        price: 0,
        bankId: 0,
        periodId: 0,
        fromAt: new Date(),
    }],
    total: 0,
    clientId: 0,
}

export const DEFAULT_NEW_SALE: SaleSchema = {
    total: 0,
    content: "<p>Adicione uma ordem</p>",
    productsOnSale: [],
}