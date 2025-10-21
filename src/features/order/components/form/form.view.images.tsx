'use client'

import { FieldValues, useFieldArray, UseFormReturn } from "react-hook-form"
import { UpsertOrderSchema } from "../../schema/upsert.schema"
import { useUploadArchive } from "@/features/archive/hooks/use.upload.archive"
import { Button } from "@/components/ui/button"
import { defaultNewArchive } from "../../constants/new.archive"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { useEffect, useState } from "react"
import { Dropzone, DropzoneContent, DropzoneEmptyState } from "@/components/ui/kibo-ui/dropzone"
import { Card } from "@/components/ui/card"
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import { Archive, Trash } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { useClipboardImages } from "../../hooks/use.clipboard"

interface FormViewArchivesInOrderProps<T extends FieldValues> {
    form: UseFormReturn<T>
    workIndex: number
    onAutoSave: (data: T) => void
}

export const FormViewImagesInOrder = ({ form, workIndex, onAutoSave }: FormViewArchivesInOrderProps<UpsertOrderSchema>) => {

    const [files, setFiles] = useState<File[] | undefined>()
    const archives = useFieldArray({ control: form.control, name: `works.${workIndex}.archives`, keyName: "key" })

    const { mutateAsync: uploadArchiveFn } = useUploadArchive()

    const handleDrop = async (files: File[]) => {
        setFiles(files)
        for (const file of files) {
            const formData = new FormData()
            formData.append('file', file)
            uploadArchiveFn(formData).then((resp) => {
                archives.append(defaultNewArchive({
                    path: resp.path,
                    type: resp.type,
                    pathUrl: resp.pathUrl,
                }))
            })
            form.handleSubmit(onAutoSave)()
        }
    }

    const isImage = (type: string) => {
        return type.startsWith("image") || /\.(jpe?g|png|gif|webp)$/i.test(type)
    }

    const pastedImages = useClipboardImages()

    useEffect(() => {
        if (pastedImages.length > 0) {
            handleDrop(pastedImages)
        }
    }, [pastedImages])

    return (
        <>

            {archives.fields.length !== 0 ?
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
                    {archives.fields.map((archive, index) => (
                        <Card key={archive.key} className="relative flex flex-col gap-0.5">
                            <Button
                                size={"icon"}
                                variant={"ghost"}
                                className="absolute bottom-0 right-0 text-muted-foreground"
                                onClick={() => { archives.remove(index) }}
                            >
                                <Trash />
                            </Button>
                            {isImage(archive.type ?? "") ? (
                                <div className="relative w-full h-40">
                                    <Image
                                        src={archive.pathUrl}
                                        alt={archive.title ?? "arquivo"}
                                        fill
                                        className="object-cover rounded-xl"
                                        unoptimized
                                    />
                                </div>
                            ) : (
                                <div className="flex items-center justify-center h-40 bg-muted text-sm rounded-[inherit]">
                                    📄 {archive.title || archive.path}
                                </div>
                            )}
                            <FormField
                                name={`works.${workIndex}.archives.${index}.title`}
                                control={form.control}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                className="border-none shadow-none line-clamp-4"
                                                onBlur={() => {
                                                    form.handleSubmit(onAutoSave)()
                                                }}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                name={`works.${workIndex}.archives.${index}.description`}
                                control={form.control}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <Input
                                                {...field}
                                                placeholder="Descrição"
                                                className="border-none shadow-none line-clamp-4"
                                                onBlur={() => {
                                                    form.handleSubmit(onAutoSave)()
                                                }}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </Card>
                    ))}
                    <Card className="bg-muted flex items-center justify-center">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant={"outline"}>Novo</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Arquivo</DialogTitle>
                                    <DialogDescription></DialogDescription>
                                </DialogHeader>
                                <Dropzone
                                    maxFiles={8}
                                    onDrop={handleDrop}
                                >
                                    <DropzoneEmptyState />
                                    <DropzoneContent />
                                </Dropzone>
                                <DialogFooter></DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </Card>
                </div>
                : <>
                    <span className="">
                        <Dialog>
                            <DialogTrigger asChild>
                                <div className="border-input has-data-[state=checked]:border-primary/50 relative flex w-full items-start gap-2 rounded-md border mt-1 p-2 shadow-xs outline-none">
                                    <div className="flex grow items-start gap-3">
                                        <Archive />
                                        <div className="grid grow gap-2">
                                            <Label htmlFor={`salesInWork`}>
                                                Arquivos{" "}
                                            </Label>
                                            <p id={`salesInWork`} className="text-muted-foreground text-xs">
                                                Caso precise pode adicionar arquivos para o trabalho
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Arquivo</DialogTitle>
                                    <DialogDescription></DialogDescription>
                                </DialogHeader>
                                <Dropzone
                                    maxFiles={8}
                                    onDrop={handleDrop}
                                >
                                    <DropzoneEmptyState />
                                    <DropzoneContent />
                                </Dropzone>
                                <DialogFooter></DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </span>
                </>}
        </>
    )
}

const ViewInList = () => { }

const ViewInCard = () => { }