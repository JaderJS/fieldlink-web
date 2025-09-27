'use client'

import { useMutation } from "@tanstack/react-query"
import { uploadArchive } from "../service/archive.service"

export const useUploadArchive = () => {
    return useMutation({
        mutationFn: uploadArchive
    })
}