import { PageShell } from '@/components/layout/PageShell'
import { Monogram } from '@/components/brand/Monogram'
import { ArrowIcon, Button } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <PageShell title="Page not found" tone="plain">
      <section className="container-x flex min-h-[100svh] flex-col items-start justify-center gap-10 py-40">
        <Monogram tone="gradient" className="h-16 w-auto" aria-hidden="true" />
        <h1 className="t-display max-w-[14ch]">
          This address <em className="italic text-accent">doesn&apos;t exist</em> — yet.
        </h1>
        <p className="t-body-lg max-w-md">The page you were looking for may have moved. Let us guide you somewhere better.</p>
        <div className="flex flex-wrap gap-3">
          <Button to="/" variant="primary" icon={<ArrowIcon />}>
            Return home
          </Button>
          <Button to="/contact" variant="ghost">
            Contact us
          </Button>
        </div>
      </section>
    </PageShell>
  )
}
