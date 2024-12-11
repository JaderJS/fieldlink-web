const QUERY_KEY = {
    getProducts: 'get-products',
    getLocation: 'get-location'
}

const processQueryKey = (key: string, items?: string[] | string | Object): string | [string, ...string[]] => {

    if (!items) {
        return key
    }
    if (Array.isArray(items) && items.length > 0) {
        return [key, ...items.map((item) => JSON.stringify(item))]
    }
    if (typeof items === 'object') {
        return [key, JSON.stringify(items)]
    }
    return key
}



export { QUERY_KEY }