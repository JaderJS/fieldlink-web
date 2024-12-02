'use client'
import { Button } from "@/components/ui/button"
import { uploadImage } from "@/functions/global"
import { cn } from "@/lib/utils"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { UploadIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { ChangeEvent, useRef, useState } from "react"
import { useForm } from "react-hook-form"

interface ImageUploaderProps {
    onUpdate?: (pathUrl: string) => void
    enable?: boolean
    src?: string
    width?: number
    height?: number
}

const PROFILE_URL = ""

export const PreviewAndImageUploader = ({ onUpdate, enable, src = PROFILE_URL, width = 200, height = 200 }: ImageUploaderProps) => {
    const { mutateAsync: uploadImageMutate, data: upload } = useMutation({ mutationFn: (body: any) => uploadImage(body) })
    const [pathUrl, setPathUrl] = useState<string>(src)
    const inputRef = useRef<HTMLInputElement | null>(null)

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        if (!event.target.files?.[0]) {
            return
        }
        const formData = new FormData()
        formData.append("image", event.target.files[0])
        uploadImageMutate(formData).then((resp) => {
            setPathUrl(resp.pathUrl)
            onUpdate?.(resp.pathUrl)
        })
    }
    return (
        <div className="relative">
            {pathUrl ? <Image
                src={pathUrl}
                alt="Imagem"
                width={width}
                height={height}
                className="rounded-full border-2 z-10"
            /> : <div className={cn(`h-[${height}px] w-[${width}px]`, 'border rounded-full flex justify-center items-center')}>
                <p className="text-muted-foreground">Nenhuma imagem</p>
            </div>}

            {<Button
                size="icon"
                variant="outline"
                onClick={() => { inputRef.current?.click() }}
                className="absolute bottom-0 left-8 rounded-full"
            >
                <UploadIcon className=" h-6 w-6" />
            </Button>}
            <input ref={inputRef} className="hidden" type="file" accept="image/*" onChange={handleFileChange} />
        </div>
    )
}

