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
    experimental: {
        serverExternalPackages: ['@react-pdf/renderer'],
    },
    output: "standalone",
};

export default nextConfig;
