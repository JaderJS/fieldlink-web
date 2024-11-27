import { api } from "@/core/api"
import { getCookie } from "cookies-next"
import { AxiosResponse } from "axios"

interface UploadImageProps {
    msg: string
    image: {
        pathUrl: string
        path: string
    }
}

export async function uploadImage(formData: FormData): Promise<UploadImageProps> {
    const resp: AxiosResponse<UploadImageProps> = await api.post(`/upload/image`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        }
    })
    return resp.data
}

interface ResponseFindLocationByCity {
    results: {
        location: {
            coordinates: {
                latitude: string
                longitude: string
            }
        }
    }[]
}

export const randomLocation = async () => {
    const resp = await api.get<ResponseFindLocationByCity>('https://randomuser.me/api/')
    const latitude = parseFloat(resp.data.results[0].location.coordinates.latitude)
    const longitude = parseFloat(resp.data.results[0].location.coordinates.longitude)
    const coordinates = [longitude, latitude]
    return coordinates
}

