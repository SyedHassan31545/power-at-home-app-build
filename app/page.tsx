import { AssumptionsSection } from '@/components/landing/assumptions-section'
import { CtaSection } from '@/components/landing/cta-section'
import { FeaturesSection } from '@/components/landing/features-section'
import { HowItWorksSection } from '@/components/landing/how-it-works'
import { LandingFooter } from '@/components/landing/landing-footer'
import { LandingHeader } from '@/components/landing/landing-header'
import { LandingHero } from '@/components/landing/landing-hero'
import { LandingMarquee } from '@/components/landing/landing-marquee'
import { SolarShowcase } from '@/components/landing/solar-showcase'
import { ScrollProgress } from '@/components/motion/scroll-progress'
import { SmoothScroll } from '@/components/motion/smooth-scroll'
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
    <SmoothScroll>
      <div className="min-h-svh bg-background">
        <ScrollProgress />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
        >
          Skip to content
        </a>

        <LandingHeader signedIn={signedIn} primaryHref={primaryHref} />

        <main id="main">
          <LandingHero primaryHref={primaryHref} primaryLabel={primaryLabel} />
          <LandingMarquee />
          <HowItWorksSection />
          <FeaturesSection />
          <AssumptionsSection />
          <SolarShowcase primaryHref={primaryHref} signedIn={signedIn} />
          <CtaSection
            primaryHref={primaryHref}
            primaryLabel={primaryLabel}
            signedIn={signedIn}
          />
        </main>

        <LandingFooter />
      </div>
    </SmoothScroll>
  )
}
