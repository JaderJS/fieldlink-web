import { ROUTES } from "@/constants/routes"

const checkIsPublicRoute = (path: string) => {
    const appPublicRoutes = Object.values(ROUTES.public)
    return appPublicRoutes.includes(path)
}

const checkIsPrivateRoute = (path: string) => {
    const appPrivateRoutes = Object.values(ROUTES.private).map((path) => path.split("*")[0])
    console.log(appPrivateRoutes, path)
    return appPrivateRoutes.some((route) => path.startsWith(route))
}

export { checkIsPrivateRoute, checkIsPublicRoute }