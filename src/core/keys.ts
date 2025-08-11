import { id } from "date-fns/locale"
import { get } from "http"

const QUERY_KEY = {
    getProducts: 'get-products',
    getLocation: 'get-location',
    getProperties: 'get-properties',
    getStations: 'get-station',
    getDatabases: 'get-databases',
    getDatabase: 'get-database',
    user: {
        getMyDailies: 'get-my-dailies'
    },
    adm: {
        getTransactions: 'get-transactions',
        getProducts: 'get-products',
        getSuppliers: 'get-suppliers',
        getBanks: 'get-banks',
        getServices: 'get-services',
        getOrders: 'get-orders',
        getClients: 'get-clients',
        getCarts: 'get-carts',
        getEquipments: 'get-equipments',
        getGroups: 'get-groups',
        getChannelsSchema: 'get-channels-schema',
        getDashBoard: 'get-dashboard',

    },
    getNotifications: 'get-notification',
    getArchives: 'get-archives',
    getPeriod: 'get-all-periods',
    getBanks: 'get-banks',
    getProductCategories: 'get-product-categories',
    service: {
        list: ['get-services'],
        byId: (id: number) => ['get-services', id],
    }
}

type ResourceId = string | number

const createKeysWithFilters = <F>(resource: string) => ({
    getAll: (filters?: F) => [resource, filters] as const,
    getById: (id: ResourceId, filters?: F) => [resource, id, filters] as const,
})

type ArchiveFilters = { transaction?: { id: number } }

const KEYS = {
    archive: createKeysWithFilters<ArchiveFilters>('get-archive'),
    bank: {
        getAll: () => [`get-bank`],
        getById: (id: number) => [`get-bank`, id]
    },
    period: {
        getAll: () => [`get-period`],
        getById: (id: number) => [`get-period`, id]
    },
    company: {
        getAll: () => [`get-company`],
        getById: (id: number) => [`get-company`, id]
    },
    transaction: createKeysWithFilters<Partial<Transaction>>('get-transaction'),
    supplier: {
        getAll: () => [`get-carts`],
        getById: (id: number) => [`get-carts`, id]
    },
    cart: {
        getAll: () => [`get-carts`],
        getById: (id: number) => [`get-carts`, id]
    },
    product: {
        getAll: () => [`get-products`],
        getById: (id: number) => [`get-products`, id],
    },
    productCategories: {
        getAll: () => [`get-product-categories`],
    },
    client: {
        getAll: () => [`get-clients`],
        getById: (id: number) => [`get-clients`, id],
    },
    station: {
        getAll: () => [`get-station`],
        getById: (id: number) => [`get-station`, id],
    },
    property: {
        getAll: () => [`get-properties`],
        getById: (id: number) => [`get-properties`, id],
    },
    order: {
        getAll: () => [`get-orders`],
        getById: (id: number) => [`get-orders`, id],
    },
    doc: {
        getAll: () => [`get-docs`],
        getById: (id: string) => [`get-docs`, id],
    }
}

export { QUERY_KEY, KEYS }