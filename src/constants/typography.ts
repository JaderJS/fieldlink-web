import { ArrowRightLeft, AudioLines, Cpu, MapPin, SignalLow, SlidersVertical, UserCheck, Users, X } from "lucide-react"
import logo from '@/../assets/logo.png'
export const TYPOGRAPHY = {
    digital: {
        land01: {
            text: 'Quais são os benefícios do sistema digital?',
            description: [
                'O lançamento do sistema MOTOTRBO consistiu em uma revolução nas soluções de comunicação corporativa, pois o rádio analógico, usado até então, apresentava uma série de restrições de funcionalidades, disponibilidade e qualidade.',
                'Assim, os benefícios proporcionados pelo MOTOTRBO foram fundamentais na expansão dessa opção de comunicação. As características mais determinantes a serem destacadas são:'
            ],
            items: [
                { icon: SignalLow, text: 'Audio de qualidade onde for', description: 'Clareza e qualidade do áudio em toda a área de cobertura independentemente da distância do ponto de repetição' },
                { icon: Cpu, text: 'Tecnologia de ponta', description: 'Tecnologia IMPRES para elevar a sensibilidade dos microfones, melhorando a propagação do som' },
                { icon: AudioLines, text: 'Supressão de ruídos', description: 'Tecnologia para supressão dos ruídos externos' },
                { icon: ArrowRightLeft, text: 'Faça mais com menos', description: 'Maior capacidade de transmissão com uma repetidora que disponibiliza duas comunicações simultâneas' },
                { icon: Users, text: 'Opção de chamadas em grupo ou particulares', description: 'Seja capaz de realizar chamadas seletivas vinculadas a um ID especifico de cada equipamento ou ainda em grupo' },
                { icon: UserCheck, text: 'Veja quem fala', description: 'Identificação dos usuários por nome ou número em cada rádio' },
                { icon: SlidersVertical, text: 'Controle total', description: 'Monitoramento remoto com abertura do áudio do funcionário, usado principalmente quando não há retorno das chamadas' },
                { icon: X, text: 'Desativação remota', description: 'Impeça que terceiros escutem as chamadas em caso de roubo ou perda do rádio' },
                { icon: MapPin, text: 'Monitore as atividades', description: 'Monitore a distância a movimentação de cada usuário e seu histórico de movimentações' }
            ]

        },
        land02: {
            text: 'Até duas repetidoras em uma só',
            src: logo,
            description: [
                'O padrão DMR também especifica o uso da tecnologia TDMA. TDMA significa Acesso Múltiplo por Divisão de Tempo. O TDMA fornece dois canais lógicos e cada espaço de canal de 12,5 kilohertz (consulte o diagrama abaixo). Isso fornece uma duplicação útil da capacidade dentro do mesmo espaço de canal analógico.',
                'Permitindo dois caminhos de conversa simultâneos e independentes em um único canal de 12,5 KHz.'
            ]
        }
    }
}