'use client'

import { ParallaxBanner } from 'react-scroll-parallax'

export const Banner = ({ src, text }: { src: string, text?: string }) => {
    return (
        <ParallaxBanner
            layers={[{ image: src, speed: -15 }]}
            className="aspect-[2/1]"
        >
            <div className="absolute inset-0 flex items-center justify-center">
                <h1 className="text-8xl text-fieldlink-secondary font-bold">{text}</h1>
            </div>
        </ParallaxBanner>
    );
};