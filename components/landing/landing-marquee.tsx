import { Clock, Lightbulb, Percent, Plug, ReceiptText, Sun, Users, Zap } from 'lucide-react'

const ITEMS = [
  { icon: ReceiptText, label: 'Progressive slab tariffs' },
  { icon: Percent, label: 'Fixed, per-unit & percentage charges' },
  { icon: Plug, label: '30-day appliance estimates' },
  { icon: Clock, label: 'Load-shedding planner' },
  { icon: Sun, label: 'Rooftop solar payback' },
  { icon: Users, label: 'Shared household ledger' },
  { icon: Lightbulb, label: 'Recommendations that show their working' },
  { icon: Zap, label: 'No invented rates' },
]

function MarqueeList({ hidden }: { hidden?: boolean }) {
  return (
    <ul
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center gap-0 py-3.5 pr-0"
    >
      {ITEMS.map((item) => (
        <li
          key={item.label}
          className="flex items-center gap-3 px-6 text-[11px] font-semibold tracking-[0.16em] whitespace-nowrap text-ivory/80 uppercase sm:text-xs"
        >
          <item.icon className="size-4 text-lime" aria-hidden="true" />
          {item.label}
          <span className="ml-6 size-1 rounded-full bg-ivory/30" aria-hidden="true" />
        </li>
      ))}
    </ul>
  )
}

export function LandingMarquee() {
  return (
    <section
      aria-label="What Power at Home covers"
      className="relative overflow-hidden border-y border-forest-deep/30 bg-forest text-ivory"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-forest-deep via-transparent to-forest-deep opacity-60" />
      <div className="relative [mask-image:linear-gradient(to_right,transparent,black_7%,black_93%,transparent)]">
        <div
          aria-hidden="true"
          className="marquee-track flex w-max"
          style={{ ['--marquee-duration' as string]: '46s' }}
        >
          <MarqueeList />
          <MarqueeList hidden />
        </div>
      </div>
    </section>
  )
}
