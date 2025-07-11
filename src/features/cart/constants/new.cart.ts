import { UpsertCartSchema } from "../schema/schema.cart";

export const DEFAULT_NEW_CART: UpsertCartSchema = {
    total: 0,
    createdAt: new Date(),
    supplierId: 0,
} 