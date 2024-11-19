import image06 from "@/../assets/image-06.jpg"
import image05 from "@/../assets/image-05.jpg"
import { Signal } from 'lucide-react'

export const CONTENT = {
    serviceCards: [
        { id: 0, href: '/work/digital', icon: Signal, src: image06, text: "Rádios digitais", description: "Digital Mobile Radio é um padrão de rádio digital aberto, recebendo reconhecimento mundial como uma tecnologia que combina voz, dados, recursos e aplicativos." },
        { id: 1, href: '/work/analog', icon: Signal, src: image05, text: "Rádios analógicos", description: "Se o que você precisa é de uma solução simples e prática, o rádio analógico pode ser a tecnologia que você está procurando." },
        { id: 2, href: '/work/roip', src: 'https://c.pxhere.com/photos/6e/59/iphone_smartphone_apps_apple_inc_mobile_phone_cell_phone_phone_communication-948354.jpg!d', text: "ROIP", description: "o RoIP aproveita o poder da Ethernet para lincar conversas de um sistema fixo de radio para um sistema VHF/UHF. Oferecendo uma maneira econômica de interconectar sistemas e operadoras de rádio de onde quer que esteja." },
    ],
    address: {
        city: 'Colider',
        address: 'Travessa Antartica, n°75, centro',
        state: 'MT',
        zipCode: '78500-000'
    },
    contact: [{ phone: '+55(66)9.9900-1400', name: 'Jader José da Silva' }, { phone: '+55(66)9.9693-1400', name: 'José Carlos da Silva' }]
}
