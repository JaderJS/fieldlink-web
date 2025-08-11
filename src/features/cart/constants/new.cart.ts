import { DEFAULT_NEW_OTHER_VALUES, UpsertCartSchema } from "../schema/schema.cart";

export const DEFAULT_NEW_CART: UpsertCartSchema = {
    total: 0,
    transactions: [{ amount: 0, bankId: 0, periodId: 0, fromAt: new Date() }],
    otherValues: [],
    productsOnCart:[],
    createdAt: new Date(),
    supplierId: 0,
} 