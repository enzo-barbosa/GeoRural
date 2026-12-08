import { Link } from 'react-router-dom'
import {
  ArrowRight,
  FileText,
  Map as MapIcon,
  PieChart,
  Ruler,
  Save,
  Sprout,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'

const CLASSES = [
  {
    name: 'Vegetação Nativa',
    description: 'Mata, cerrado, floresta e áreas úmidas',
    color: '#1a5276',
  },
  {
    name: 'Pastagem',
    description: 'Pasto manejado e vegetação herbácea',
    color: '#0E6B3D',
  },
  {
    name: 'Agricultura',
    description: 'Lavouras, silvicultura e cultivos',
    color: '#2ecc71',
  },
  {
    name: 'Solo Exposto',
    description: 'Terra sem cobertura, mineração e dunas',
    color: '#f39c12',
  },
  {
    name: 'Área Construída',
    description: 'Edificações, estradas e áreas urbanas',
    color: '#e74c3c',
  },
  {
    name: 'Água',
    description: 'Rios, represas, lagos e reservatórios',
    color: '#2e86de',
  },
]

const STEPS = [
  {
    title: 'Delimite a área',
    description:
      'Desenhe o polígono no mapa ou busque por endereço e coordenadas. Você pode salvar a área para reutilizar depois.',
  },
  {
    title: 'Escolha a análise',
    description:
      'Use Sentinel-2 (10 m) ou Landsat 8 (30 m) e selecione o modelo automático, Random Forest, SVM ou U-Net.',
  },
  {
    title: 'Leia o resultado',
    description:
      'Receba o mapa de cobertura, as áreas por classe, as medidas reais e o relatório em PDF.',
  },
]

const RECEIVES = [
  {
    icon: MapIcon,
    title: 'Mapa temático interativo',
    description:
      'Camada de classificação sobre a imagem de satélite, com legenda das seis classes e navegação no mapa.',
  },
  {
    icon: PieChart,
    title: 'Áreas e percentuais por classe',
    description:
      'Quanto da área está em vegetação, pastagem, agricultura, solo exposto, área construída e água.',
  },
  {
    icon: Ruler,
    title: 'Medidas reais',
    description:
      'Área em hectares e perímetro em metros, calculados a partir do polígono e da resolução do satélite.',
  },
  {
    icon: Sprout,
    title: 'Análise de áreas ociosas',
    description:
      'Identifique solo exposto e pastagem com potencial para arrendamento, recuperação ou novo uso produtivo.',
  },
  {
    icon: Save,
    title: 'Salvar áreas e resultados',
    description:
      'Salve polígonos para reclassificar depois e mantenha os resultados vinculados a cada área.',
  },
  {
    icon: FileText,
    title: 'Relatório PDF e histórico',
    description:
      'Baixe o relatório da análise e consulte tudo o que já foi processado na sua conta.',
  },
]

export function Home() {
  const { user } = useAuth()

  return (
    <div className="bg-canvas">
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-2 font-mono text-[11px] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              Imagens de satélite · 6 classes · Brasil e global
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-5xl lg:text-6xl">
              Classifique o uso da terra a partir do espaço.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg">
                Desenhe ou busque uma área, escolha o satélite e receba um mapa
                de cobertura, áreas por classe, medidas reais e relatório em
                PDF.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={user ? '/classify' : '/register'}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-strong"
              >
                {user ? 'Classificar uma área' : 'Criar conta'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#como-funciona"
                className="inline-flex h-11 items-center rounded-full border border-line bg-surface px-6 text-sm font-semibold text-ink-soft transition-colors hover:bg-secondary"
              >
                Como funciona
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-muted">
              <span>Sentinel-2 · 10 m</span>
              <span className="h-3 w-px bg-line" />
              <span>Landsat 8 · 30 m</span>
              <span className="h-3 w-px bg-line" />
              <span>MapBiomas / ESA WorldCover</span>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                <div className="flex items-center gap-2 font-mono text-[11px] text-muted">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  AOI · 128,4 ha
                </div>
                <span className="font-mono text-[11px] text-muted">
                  -22.7252, -47.6493
                </span>
              </div>

              <div className="map-grid relative aspect-[4/3] bg-[#f8faf7]">
                <svg
                  viewBox="0 0 400 300"
                  className="absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <g
                    fill="none"
                    stroke="rgba(14, 90, 58, 0.16)"
                    strokeWidth="1"
                  >
                    <path d="M-20 220 C 60 180, 120 240, 200 200 S 340 160, 430 210" />
                    <path d="M-20 250 C 70 210, 130 270, 210 230 S 350 190, 430 240" />
                    <path d="M-20 190 C 50 150, 120 210, 200 170 S 340 130, 430 180" />
                  </g>
                  <polygon
                    points="120,70 300,90 330,210 170,250 90,170"
                    fill="rgba(14, 90, 58, 0.10)"
                    stroke="#0e5a3a"
                    strokeWidth="2"
                  />
                  {[
                    [120, 70],
                    [300, 90],
                    [330, 210],
                    [170, 250],
                    [90, 170],
                  ].map(([cx, cy]) => (
                    <circle
                      key={`${cx}-${cy}`}
                      cx={cx}
                      cy={cy}
                      r="3"
                      fill="#0e5a3a"
                    />
                  ))}
                </svg>

                <div className="absolute bottom-3 left-3 rounded-lg border border-line bg-surface/90 px-3 py-2 backdrop-blur">
                  <p className="font-mono text-[10px] uppercase tracking-wide text-muted">
                    Amostra
                  </p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {CLASSES.slice(0, 3).map((item) => (
                      <span
                        key={item.name}
                        className="flex items-center gap-1.5 text-[10px] text-ink-soft"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-px bg-line">
                {CLASSES.map((item) => (
                  <div key={item.name} className="bg-surface px-3 py-3">
                    <span
                      className="mb-1 block h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <p className="text-[11px] font-medium leading-4 text-ink-soft">
                      {item.name}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="como-funciona"
        className="scroll-mt-20 border-y border-line bg-surface"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Como funciona
            </h2>
            <p className="mt-3 text-base leading-7 text-muted">
              Da área desenhada ao relatório, em três passos.
            </p>
          </div>

          <ol className="mt-10 grid gap-8 text-center md:grid-cols-3 md:gap-0">
            {STEPS.map((step, index) => (
              <li
                key={step.title}
                className={cn(
                  'md:px-8',
                  index > 0 && 'md:border-l md:border-line'
                )}
              >
                <span className="font-mono text-xs text-primary">
                  0{index + 1}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-ink">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-canvas">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              O que você recebe
            </h2>
            <p className="mt-3 text-base leading-7 text-muted">
              Um retrato completo da área, não só um mapa colorido.
            </p>
          </div>

          <div className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {RECEIVES.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="bg-surface p-5 sm:p-6">
                  <Icon className="h-5 w-5 text-primary" />
                  <h3 className="mt-3 text-sm font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted">
                    {item.description.trim()}
                  </p>
                </div>
              )
            })}
          </div>

          <div className="mt-8 text-center">
            <Link
              to={user ? '/classify' : '/register'}
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-strong"
            >
              {user ? 'Classificar uma área' : 'Começar agora'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Cobertura
              </h2>
              <p className="mt-3 text-base leading-7 text-muted">
                O sistema escolhe automaticamente a base de rótulos conforme a
                localização da área.
              </p>
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-line p-4">
                  <p className="font-semibold text-ink">Brasil</p>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    Rótulos MapBiomas e seis classes de cobertura. A U-Net é
                    usada apenas com Sentinel-2.
                  </p>
                </div>
                <div className="rounded-xl border border-line p-4">
                  <p className="font-semibold text-ink">Fora do Brasil</p>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    Rótulos ESA WorldCover e modelos Random Forest/SVM globais.
                    A U-Net não está disponível.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Classes de cobertura
              </h2>
              <ul className="mt-6 divide-y divide-line border-y border-line">
                {CLASSES.map((item) => (
                  <li key={item.name} className="flex items-start gap-3 py-3">
                    <span
                      className="mt-1 h-3 w-3 flex-shrink-0 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted">{item.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="relative overflow-hidden">
          <div
            className="map-grid absolute inset-0 opacity-20"
            aria-hidden="true"
          />
          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Pronto para classificar sua área?
              </h2>
              <p className="mt-3 text-base leading-7 text-primary-foreground/80">
                Crie sua conta, delimite a área e receba o mapa, as medidas e o
                relatório em PDF.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                {user ? (
                  <Link
                    to="/classify"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-primary-strong transition-colors hover:bg-sage"
                  >
                    Classificar uma área
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-primary-strong transition-colors hover:bg-sage"
                    >
                      Criar conta
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/login"
                      className="inline-flex h-11 items-center rounded-full border border-white/30 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                    >
                      Entrar
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 py-12 text-white">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p>TCC - Geolocalização de Propriedades Rurais</p>
          <p className="mt-1 text-gray-400">
            Centro Universitário de Fernandópolis
          </p>
          <Link
            to="/methodology"
            className="mt-4 inline-flex text-sm font-medium text-gray-300 transition-colors hover:text-white"
          >
            Sobre o método
          </Link>
        </div>
      </footer>
    </div>
  )
}
