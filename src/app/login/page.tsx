'use client'

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/providers/auth"
import { zodResolver } from "@hookform/resolvers/zod"
import { Separator } from "@radix-ui/react-select"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { z } from "zod"

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1)
})

type LoginSchema = z.infer<typeof loginSchema>

export default function Login() {
    const { push, refresh } = useRouter()
    const { login } = useAuth()
    const form = useForm<LoginSchema>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } })

    const fetch = () => {
        push('/')
    }

    return (
        <main className="flex-1 flex justify-center items-center">

            <Card className="p-12 lg:w-1/3">

                <CardTitle className="text-center text-4xl antialiased">Login</CardTitle>

                <CardContent className="space-y-3">

                    <Form {...form}>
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
                        <Button className="w-full" type="button" onClick={form.handleSubmit(login)}>Login</Button>

                    </Form>
                    <Separator />
                    <p className="text-muted-foreground text-sm">Ainda não tem uma conta? se <Link href="/register" className="underline hover:text-fieldlink-secondary">inscreva</Link></p>
                </CardContent>

                <Button className="w-full" type="button" onClick={() => fetch()}>Home</Button>
            </Card>

        </main >
    )
}