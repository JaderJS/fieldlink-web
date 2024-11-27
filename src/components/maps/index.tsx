'use client'

import { Site } from '@/functions/properties'
import dynamic from 'next/dynamic'

interface MapCallerPros {
    sites: Site[]
}

const LazyMap = dynamic(() => import('@/components/maps/map'), {
    ssr: false,
    loading: () => <p>Loading...</p>,
})


function MapCaller(props: MapCallerPros) {
    return <LazyMap {...props} />
}

export default MapCaller