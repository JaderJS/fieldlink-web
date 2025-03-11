'use client'
import { PreviewAndImageUploader } from "@/components/global/preview.uploader.image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/providers/auth"
import { zodResolver } from "@hookform/resolvers/zod"
import { Separator } from "@radix-ui/react-select"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { z } from "zod"


const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
    name: z.string().min(1),
    nickname: z.string().min(3),
    avatarUrl: z.string().url()
})

type RegisterSchema = z.infer<typeof registerSchema>

export default function Register() {

    const { register } = useAuth()
    const form = useForm<RegisterSchema>({ resolver: zodResolver(registerSchema), defaultValues: { email: "", name: "", nickname: "", avatarUrl: "", password: "" } })

    return (
        <main className="flex-1 flex justify-center items-center">

            <Card className="p-6 lg:w-1/3">

                <CardTitle className="text-center text-4xl antialiased">Registre-se</CardTitle>
                <CardDescription>Registre-se agora mesmo, só leva alguns minutinhos</CardDescription>

                <CardContent className="space-y-2">
                    <PreviewAndImageUploader onUpdate={(pathUrl) => form.setValue('avatarUrl', pathUrl)} />
                    <Form {...form}>
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Nome</FormLabel>
                                    <FormControl>
                                        <Input placeholder="fulano de tal" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="nickname"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Apelido</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Fulano@" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input placeholder="example@gmail.com" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Senha</FormLabel>
                                    <FormControl>
                                        <Input placeholder="senha" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button className="w-full" onClick={form.handleSubmit(register)}>Login</Button>
                    </Form>

                </CardContent>

            </Card>

        </main >
    )
}