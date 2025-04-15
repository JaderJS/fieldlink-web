import { id } from "date-fns/locale"

const QUERY_KEY = {
    getProducts: 'get-products',
    getLocation: 'get-location',
    getProperties: 'get-properties',
    getStations: 'get-stations',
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

export { QUERY_KEY }