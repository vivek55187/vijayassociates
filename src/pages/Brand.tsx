import { useRef } from 'react'
import { PageShell } from '@/components/layout/PageShell'
import { Monogram } from '@/components/brand/Monogram'
import { SectionLabel } from '@/components/ui/SectionLabel'
import { useScrollReveals } from '@/components/ui/Reveal'
import { cn } from '@/lib/cn'

const assets = [
  { file: 'va-logo-primary.svg', title: 'Primary logo', note: 'Rose-gold monogram and ivory wordmark on charcoal.', bg: 'bg-charcoal' },
  { file: 'va-logo-on-dark.svg', title: 'Dark-background version', note: 'Transparent — for charcoal, black or dark photography.', bg: 'bg-charcoal-2' },
  { file: 'va-logo-on-light.svg', title: 'Light-background version', note: 'Transparent — deep copper and charcoal for ivory or white.', bg: 'bg-[#F3EFE8]' },
  { file: 'va-logo-horizontal-on-dark.svg', title: 'Horizontal · dark', note: 'For headers, signage and letterheads.', bg: 'bg-charcoal' },
  { file: 'va-logo-horizontal-on-light.svg', title: 'Horizontal · light', note: 'For headers, signage and letterheads.', bg: 'bg-[#EAE4DA]' },
  { file: 'va-monogram-rose.svg', title: 'Monogram · rose gold', note: 'The mark alone — recognisable without the name.', bg: 'bg-charcoal' },
  { file: 'va-monogram-copper.svg', title: 'Monogram · copper', note: 'For light surfaces.', bg: 'bg-[#F3EFE8]' },
  { file: '../favicon.svg', title: 'Favicon', note: 'Heavier hairlines so the mark holds at 16 px.', bg: 'bg-charcoal-2', small: true },
]

const palette = [
  { name: 'Charcoal Black', hex: '#171817', mode: 'Dark' },
  { name: 'Secondary Charcoal', hex: '#222321', mode: 'Dark' },
  { name: 'Rose Gold', hex: '#C98975', mode: 'Signature' },
  { name: 'Soft Champagne', hex: '#D9C2A5', mode: 'Dark' },
  { name: 'Ivory', hex: '#F3EFE8', mode: 'Both' },
  { name: 'Secondary Ivory', hex: '#EAE4DA', mode: 'Light' },
  { name: 'Primary Text', hex: '#242321', mode: 'Light' },
  { name: 'Deep Copper', hex: '#9D6253', mode: 'Light' },
  { name: 'Champagne (light)', hex: '#C9AA91', mode: 'Light' },
]

export default function Brand() {
  const root = useRef<HTMLDivElement>(null)
  useScrollReveals(root)
  return (
    <PageShell title="Brand" tone="plain" description="Vijay Associates brand identity — the VA monogram, logo versions and colour system.">
      <div ref={root}>
        <section className="container-x pt-36 pb-20 md:pt-44">
          <SectionLabel>Brand Identity</SectionLabel>
          <div className="mt-10 grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="t-display">
                The <em className="italic text-accent">Shared Line.</em>
              </h1>
              <p className="t-body-lg mt-8 max-w-xl">
                The VA monogram is a single ligature. In classical high-contrast serif logic, strokes falling to the right are heavy
                and strokes rising to the right are hairlines — so the V&apos;s thin right arm and the A&apos;s thin left leg become one
                and the same stroke. Two letters, one shared line: the way a consultant connects two parties.
              </p>
            </div>
            <div className="flex justify-center lg:col-span-4 lg:col-start-9" data-reveal="fade">
              <Monogram tone="gradient" className="h-auto w-full max-w-[280px]" aria-hidden="true" />
            </div>
          </div>
        </section>

        <section className="container-x border-t border-line py-20" aria-labelledby="br-logos">
          <h2 id="br-logos" className="t-h2">
            Logo versions
          </h2>
          <ul className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
            {assets.map((a) => (
              <li key={a.file} className="border border-line" data-reveal="fade">
                <div className={cn('flex aspect-[16/9] items-center justify-center p-10', a.bg)}>
                  <img
                    src={`/brand/${a.file}`}
                    alt={a.title}
                    className={cn('h-auto max-h-full', a.small ? 'w-16' : 'w-full max-w-[420px]')}
                    loading="lazy"
                  />
                </div>
                <div className="flex items-start justify-between gap-6 p-6">
                  <div>
                    <h3 className="font-serif text-[1.5rem] leading-tight">{a.title}</h3>
                    <p className="t-body mt-2">{a.note}</p>
                  </div>
                  <a
                    href={`/brand/${a.file}`}
                    download
                    className="t-meta shrink-0 border-b border-current pb-0.5 text-[0.62rem] text-accent-strong"
                  >
                    SVG
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="container-x border-t border-line py-20" aria-labelledby="br-colour">
          <h2 id="br-colour" className="t-h2">
            Colour
          </h2>
          <ul className="mt-12 grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-5" data-reveal="stagger">
            {palette.map((c) => (
              <li key={c.hex} className="bg-bg">
                <div className="aspect-[4/3]" style={{ background: c.hex }} />
                <div className="p-4">
                  <p className="font-serif text-[1.2rem] leading-tight">{c.name}</p>
                  <p className="t-meta mt-1 text-muted">
                    {c.hex} · {c.mode}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-16 grid gap-10 md:grid-cols-2">
            <div>
              <p className="t-eyebrow text-muted">Display</p>
              <p className="mt-3 font-serif text-[3.4rem] leading-none font-light">Cormorant Garamond</p>
            </div>
            <div>
              <p className="t-eyebrow text-muted">Text</p>
              <p className="mt-3 text-[2.2rem] leading-none font-medium">Manrope</p>
            </div>
          </div>
        </section>
      </div>
    </PageShell>
  )
}
