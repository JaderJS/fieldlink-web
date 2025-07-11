import { randomInt } from "node:crypto"
import { SaleSchema, UpsertOrderSchema } from "../schema/upsert.schema"

export const DEFAULT: UpsertOrderSchema = {
    title: "Nova ordem",
    total: 0,
    clientId: 0,
}

export const DEFAULT_SALE: SaleSchema = {
    total: 0,
    productsOnSale: [],
}