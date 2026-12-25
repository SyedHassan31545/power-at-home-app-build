import { HeroPreview } from '@/components/landing/hero-preview'
import { LandingHeader } from '@/components/landing/landing-header'
import {
  AssumptionsSection,
  CtaBandSection,
  FeaturesSection,
  HeroCopy,
  HowItWorksSection,
  LandingFooter,
  SolarCalloutSection,
} from '@/components/landing/landing-sections'
import { createClient } from '@/lib/supabase/server'

export default async function LandingPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const signedIn = Boolean(user)
  const primaryHref = signedIn ? '/app' : '/auth/signup'
  const primaryLabel = signedIn ? 'Open dashboard' : 'Start tracking free'

  return (
    <div className="min-h-svh bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
      >
        Skip to content
      </a>

      <LandingHeader signedIn={signedIn} primaryHref={primaryHref} />

      <main id="main">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-14 pb-16 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-20 lg:pb-24">
          <HeroCopy primaryHref={primaryHref} primaryLabel={primaryLabel} />
          <div className="rise-in [animation-delay:120ms]">
            <HeroPreview />
          </div>
        </section>

        <HowItWorksSection />
        <FeaturesSection />
        <AssumptionsSection />
        <SolarCalloutSection primaryHref={primaryHref} signedIn={signedIn} />
        <CtaBandSection
          primaryHref={primaryHref}
          primaryLabel={primaryLabel}
          signedIn={signedIn}
        />
      </main>

      <LandingFooter />
    </div>
  )
}
