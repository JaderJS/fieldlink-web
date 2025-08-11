interface Property {
    id: number
    title: number
    clientId: number
    city: string
    updateAt: Date
    createAt: Date

    client: Client
    station: any
}