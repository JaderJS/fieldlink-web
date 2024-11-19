import { ArrowRightLeft, AudioLines, BicepsFlexed, BicepsFlexedIcon, Cpu, Dumbbell, Factory, GraduationCap, MapPin, SignalLow, Siren, SlidersVertical, Trees, UserCheck, Users, X } from "lucide-react"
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
    },
    about: {
        history: {
            text: 'Quem somos?',
            image: '',
            description: ['Nascidos no estado de Mato Grosso, somo uma empresa com foco em desenvolver soluções estratégicas na comunicação ágil no campo e industria. Fazendo isso acima de tudo com amor e profissionalismo']
        },
        objectives: [
            { text: 'Missão', description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum' },
            { text: 'Missão', description: 'Lorem ipsum ada askla qdoa asdla qiojdaa akamddl amskda akmadkoam ask' },
            { text: 'Missão', description: 'Lorem ipsum ada askla qdoa asdla qiojdaa akamddl amskda akmadkoam ask' }
        ],
        lab: {
            text: 'Laboratório e equipe preparada',
            description: [
                'Com um Laboratório montado e especializado para serviços de rádio propagação, temos uma equipe sempre pronta para diagnosticar e resolver defeitos para solucionar problemas da área.',
                'Contando ainda com toda o aparato necessário para verificação em pleno campo, de modo que o cliente muita das vezes nem precise remover o equipamento com defeito, bastando que nossa equipe vá até você'
            ]
        }
    },
    analog: {
        banner01: {
            text: 'Robusto e confiável',
            description: 'Comunicação fácil e simples para atender suas necessidades',
            src: 'https://c.pxhere.com/photos/c5/25/field_grass_winding_road_sunset_nature_landscape_countryside_outdoors_grass_field-533868.jpg!d'
        },
        overview: [
            'Considerados os "vovôs" da rádio comunicação, os rádios analógicos ainda têm seu lugar garantido na era da comunicação moderna. Embora muitas vezes confundidos com rádios amadores, eles estão a quilômetros de distância em robustez e aplicação profissional. Equipados com a confiável tecnologia de transmissão em FM, esses rádios continuam a entregar, com consistência, uma comunicação direta, robusta e confiável, mesmo em circunstâncias adversas.',
            'Os rádios analógicos estão disponíveis tanto nas faixas de frequência VHF quanto UHF. Cada uma delas oferece benefícios específicos de alcance e penetração de sinal, sendo essenciais em diversas situações operacionais. É importante lembrar que, para operar qualquer sistema de rádio no Brasil, as frequências precisam ser devidamente homologadas e licenciadas pela ANATEL, assegurando um funcionamento legal e protegido contra interferências indesejadas.',
            'Quando o assunto é comunicação por áudio, os rádios analógicos foram pioneiros em permitir transmissões em tempo real, e essa vantagem tecnológica moldou a maneira como operações críticas se comunicam até hoje. Seja em segurança pública, logística, transporte ou construção, esses rádios cumprem um papel essencial em manter equipes conectadas, garantindo a coordenação e segurança necessárias para o sucesso das operações diárias.',
            'Embora novas tecnologias estejam em alta, os rádios analógicos continuam a ser a escolha certa para quem busca simplicidade com máxima confiabilidade. Suas funcionalidades de fácil manuseio e manutenção, somadas à construção robusta, fazem desses rádios um parceiro ideal em ambientes onde a comunicação não pode falhar.'
        ],
        banner02: {
            src: 'https://c.pxhere.com/photos/db/92/police_cop_police_uniforms_police_uniform_guard_watch_police_officers_handcuffs-957362.jpg!d',
            title: 'Soluções acessíveis e versáteis',
            subtitle: 'Os rádios analógicos oferecem uma solução de comunicação econômica, sendo ideais para casos que precisem de robustez e simplicidade.',
        },
        features: [
            {
                icon: Dumbbell,
                text: 'Confiabilidade comprovada',
                description: 'Equipamentos com desempenho sólido mesmo em condições adversas.',
            },
            {
                icon: GraduationCap,
                text: 'Operação intuitiva',
                description: 'Facilidade de uso que permite comunicação rápida e direta.',
            },
            {
                icon: BicepsFlexed,
                text: 'Alta durabilidade',
                description: 'Construção resistente, adequada para ambientes industriais e externos.',
            }
        ],
        banner03: {
            src: 'https://c.pxhere.com/photos/9b/0a/summer_sky_field_clouds_rural_landscape_cornfield_pennsylvania-122700.jpg!d',
            title: 'Preenche a sua necessidade',
            subtitle: ''
        },
        applications: [
            { icon: Factory, title: 'Indústrias', description: 'Ideal para segurança, logística, transporte e construção.' },
            { icon: Trees, title: 'Campo e lavoura', description: 'Conexão contínua entre equipes em diferentes locais, garantindo coordenação eficiente.' },
            { icon: Siren, title: 'Segurança e monitoramento', description: 'Fundamental para comunicação em sistemas de segurança e vigilância.' },
        ],
    },
    budget: {
        question: 'E ai! Gostou e quer saber mais?',
        text: 'Solicite já um orçamento'
    },
    asks: [
        { question: 'Qual rádio devo comprar?', answer: 'existem inúmeros modelos e valores disponíveis no mercado, sendo alguma das mais famosas Motorola, Hytera, Baofeng, Vertex, Radiodity e entre outras, contando cada uma com uma infinidade de modelos e recursos disponíveis. Se atente em ter certeza na sua compra que seus equipamentos operam na mesma faixa de frequência e com os recursos que deseja utilizar.' },
        { question: 'Qual a diferença prática entre VHF e UHF?', answer: 'Em termos gerais frequências em UHF tem maior poder de refração e são indicadas para ambientes urbanos, já as frequências em VHF operam melhor em ambiente rural.' },
        { question: 'Tenho um rádio em UHF posso utiliza-lo em um sistema VHF?', answer: 'Não, equipamentos projetados para operar em VHF/UHF não deslocam a faixa de funcionamento, salvo exceções equipamentos dual band, que são projetados para operar nas duas.' },
        { question: 'Qual o alcance?', answer: 'Essa pergunta é sempre um gigantesco depende, isso pois existem inúmeras variáveis a serem levadas em conta para determinar tal pergunta. Em média um rádio móvel (carro) opera por volta de 10Km de rádio e um equipamento portátil apenas 4Km.Contudo esses valores são uma média e não determinam o real alcance de um sistema, por isso é sempre recomendado que você possa entrar em contato para melhor esclarecimento.' },
        { question: 'O que é uma repetidora?', answer: 'Repetidoras são células de rádio receptor e transmissor interligadas entre sí através de uma interface, posicionadas estrategicamente para receberem toda a comunicação e retransmiti-la com maior potência e eventualmente estendendo a cobertura do sistema de rádio.' },
        { question: '', answer: '' },
    ],
    glossary: {
        snr: 'Relação de sinal ruido'
    }
}