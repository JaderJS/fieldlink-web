import { Footer } from "@/components/global/footer"
import { CarouselAction, CarouselDescription, CarouselHeader, CarouselTitle } from "@/components/landpage/carousel/carousel"
import { Banner } from "@/components/landpage/parallax-banner"
import { ServiceCards } from "@/components/landpage/service-card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Terminal } from "lucide-react"

import image01 from '@/../assets/image-07.jpg'
import image02 from '@/../assets/image-02.jpg'
import image03 from '@/../assets/image-03.jpg'

import { Carousel } from "@/components/landpage/carousel"


export default function Home() {
  return (
    <main className="flex-1 flex flex-col items-center">

      <span className="bg-fieldlink-secondary/40 h-1 w-full" />
      <Carousel />

      <ServiceCards />

      {/* <Banner src="/image-06.jpg" text="Lorem ipsum" />
      <Alert className="h-96">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Heads up!</AlertTitle>
        <AlertDescription>
          You can add components to your app using the cli.
        </AlertDescription>
      </Alert> */}

      {/* <Banner src="/image-05.jpg" text="Lorem ipsum" />
      <Alert className="h-96">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Heads up!</AlertTitle>
        <AlertDescription>
          You can add components to your app using the cli.
        </AlertDescription>
      </Alert> */}

      <Footer />
    </main>
  )
}
