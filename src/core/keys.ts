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

const KEYS = {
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