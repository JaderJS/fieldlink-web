'use client'

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/providers/auth"
import { zodResolver } from "@hookform/resolvers/zod"
import { Separator } from "@radix-ui/react-select"
import { Eye } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1)
})

type LoginSchema = z.infer<typeof loginSchema>

export default function Login() {

    const [typeTextPassword, setTypeTextPassword] = useState<"text" | "password">("password")
    const { login } = useAuth()

    const form = useForm<LoginSchema>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } })
    return (
        <>DEBUG</>
    )
    return (
        <main className="flex-1 flex justify-center items-center">

            <Card className="p-12 lg:w-1/3">
                <CardHeader>
                    <CardTitle className="text-center text-4xl antialiased">Fieldlink</CardTitle>
                </CardHeader>

                <CardContent className="space-y-3">

                    <Form {...form}>
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <Input placeholder="example@gmail.com" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex w-full items-center space-x-2">
                            <FormField
                                control={form.control}
                                name="password"
                                render={({ field }) => (
                                    <FormItem className="flex-1">
                                        <FormControl>
                                            <Input type={typeTextPassword} placeholder="senha" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <Button
                                onClick={() => setTypeTextPassword((prev) => prev === 'password' ? 'text' : 'password')}
                                size="icon"
                                variant="outline"
                            ><Eye /></Button>
                        </div>
                        <Button className="w-full" type="button" onClick={form.handleSubmit(login)}>Login</Button>

                    </Form>
                    <Separator />
                    <p className="text-muted-foreground text-sm">Ainda não tem uma conta? se <Link href="/register" className="underline hover:text-fieldlink-secondary">inscreva</Link></p>
                </CardContent>
            </Card>

        </main >
    )
}