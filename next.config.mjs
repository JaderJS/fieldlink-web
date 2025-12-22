/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: '*'
            },
            {
                protocol: 'http',
                hostname: '*'
            },
        ]
    },
    env: {
        NEXT_PUBLIC_URL_BACK_END: process.env.NEXT_PUBLIC_URL_BACK_END,
        NEXT_PUBLIC_URL_BACK_END_BRIDGE: process.env.NEXT_PUBLIC_URL_BACK_END_BRIDGE,
        NEXT_PUBLIC_NODE_ENV: process.env.NODE_ENV,
    },
    // serverExternalPackages: ['@react-pdf/renderer'],
    output: "standalone",
    transpilePackages: ["@react-pdf/renderer"],
}

export default nextConfig;
