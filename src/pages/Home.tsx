import { PageShell } from '@/components/layout/PageShell'
import { HomeHero } from '@/components/home/HomeHero'
import { BrandIntro } from '@/components/home/BrandIntro'
import { Achievements } from '@/components/sections/Achievements'
import { Philosophy } from '@/components/home/Philosophy'
import { SelectedWork } from '@/components/home/SelectedWork'
import { Presence } from '@/components/sections/Presence'
import { SignatureProject } from '@/components/home/SignatureProject'
import { ContactInvite } from '@/components/sections/ContactInvite'

export default function Home() {
  return (
    <PageShell tone="image">
      <HomeHero />
      <BrandIntro />
      <Achievements />
      <Philosophy />
      <SelectedWork />
      <Presence />
      <SignatureProject />
      <ContactInvite />
    </PageShell>
  )
}
