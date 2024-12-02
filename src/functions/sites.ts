import { api } from "@/core/api"

export interface ResponseGetSites {
    sites: {
        property: Property
        frequency: { rx: number, tx: number }
        _id: string
    }[]
}
interface Property {
    _id: string
    name: string
}

const getSites = async ({ queryKey }: any) => {
    const [_key, { frequency, proximity }] = queryKey
    const resp = await api.get<ResponseGetSites>(`/site`, {
        params: {
            frequency,
            proximity
        }
    })
    return resp.data
}

const createOneOrMoreSiteInProperty = async ({ _id, body }: { _id: string, body: any }) => {
    const resp = await api.post(`/site/${_id}`, body)
    return resp.data
}

const deleteOneSite = async ({ property_id, site_id }: { property_id: string, site_id: string }) => {
    const resp = await api.delete(`/site/${site_id}`, { params: { property_id } })
    return resp.data
}

const getSitesByLocation = async ({ site_id, ...params }: { site_id: string, maxDistance: number }) => {
    const resp = await api.get(`/site/${site_id}/info`, { params: params })
    return resp.data
}

const findOtherSites = async (body: { frequency: { rx: number, tx: number } }) => {
    const resp = await api.post(`/site/find-other-sites`, body)
    return resp.data
}



export { getSites, findOtherSites, createOneOrMoreSiteInProperty, deleteOneSite, getSitesByLocation }