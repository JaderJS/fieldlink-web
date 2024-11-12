'use client'

import { cn } from '@/lib/utils';
import { forwardRef, HTMLAttributes, ReactNode } from 'react';
import { ParallaxBanner } from 'react-scroll-parallax'

export const Banner = ({ src, text, children }: { src: string, text?: string, children?: ReactNode }) => {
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

const BannerComponent = ({ src, children }: { src: string, children?: ReactNode }) => {
    return (
        <ParallaxBanner
            layers={[{ image: src, speed: -15 }]}
            className="aspect-[2/1]"
        >
            {children}
        </ParallaxBanner>
    )
}



const BannerContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(({ className, children, ...props }, ref) => (
    <div ref={ref} className={cn(className,"absolute inset-0 flex items-center justify-center")} {...props}>
        {children}
    </div>
))

BannerContent.displayName= 'BannerContent'


export { BannerComponent, BannerContent }