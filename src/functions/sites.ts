import { api } from "@/core/api"
import { QueryFunctionContext } from "@tanstack/react-query"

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

const upsertOneOrManySiteInProperty = async ({ property_id, body }: { property_id: string, body: any }) => {
    const resp = await api.post(`/site/property/${property_id}`, body)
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

interface ResponseGetAllSitesInProperty {
    sites: SiteProps[]
}
export interface SiteProps {
    _id: string
    frequency: { rx: number, tx: number }
    system: {
        analog: {
            type: 'CSQ' | 'TPL' | 'DPL'
            encoder: number
            decoder: number
        },
        digital: {
            slot: number
            colorCode: number
        }
    },
    coordinate?: {
        name: string
        location: {
            coordinates: number[]
            type: string
        }
    }
}
const getAllSitesInProperty = async (ctx: QueryFunctionContext<[string, { property_id: string }]>) => {
    const resp = await api.get<ResponseGetAllSitesInProperty>(`/site/property/${ctx.queryKey[1].property_id}`)
    return resp.data
}
interface ResponseGetOneSite {
    site: SiteProps
}
const getOneSite = async (ctx: QueryFunctionContext<[string, { property_id: string, site_id?: string }]>) => {
    const resp = await api.get<ResponseGetOneSite>(`/site/${ctx.queryKey[1].site_id}/property/${ctx.queryKey[1].property_id}`)
    return resp.data
}

export { getSites, getOneSite, findOtherSites, createOneOrMoreSiteInProperty, deleteOneSite, upsertOneOrManySiteInProperty, getSitesByLocation, getAllSitesInProperty }