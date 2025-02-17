'use client'

import { useState } from 'react'
import Dropzone, { useDropzone } from 'react-dropzone'
import { File, FileIcon } from 'lucide-react'
import { Input } from '../ui/input'
import Image from 'next/image'

interface UploaderProps {
    onChange: (data: any) => void
    onBlur: (data: any) => void,
    value: any
}

const Uploader = ({ value, onChange, onBlur }: UploaderProps) => {

    const [file, setFile] = useState<{ name: string, size: string, preview: string, isImage: boolean }>()

    const onDrop = (files: File[]) => {
        if (files.length === 0)
            return

        setFile({
            name: files[0].name,
            size: `${(files[0].size / 1024).toFixed(2)} KB`,
            preview: URL.createObjectURL(files[0]),
            isImage: files[0].type.includes("image")
        })
        onChange(files[0])
    }

    const { getRootProps, getInputProps } = useDropzone({
        multiple: false,
        onDrop
    })
    return (
        <>
            <div className="border-2 border-dashed border-gray-200 rounded-lg flex flex-col gap-1 p-6 items-center" {...getRootProps()}>
                <FileIcon className="w-12 h-12" />
                <span className="text-sm font-medium text-gray-500">Segure e arraste um arquivo, ou clique aqui!</span>
                <span className="text-xs text-gray-500">PDF, image, video, ou audio</span>
            </div>
            <div className="space-y-2 text-sm">
                <Input {...getInputProps()} />
            </div>
            {file && (
                <div className='flex gap-x-3 items-center justify-start py-3'>
                    {!file.isImage && < File className='lg:w-12 lg:h-12' />}
                    {file.isImage && <Image width={50} height={50} alt='miniature' src={file.preview} />}
                    <span className='text-muted-foreground text-xs'>{file.size}</span>
                    <span className='text-muted-foreground'>{file.name}</span>
                </div>
            )}
        </>

    )

}

export { Uploader }