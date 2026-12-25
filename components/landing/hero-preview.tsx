import { NumberTicker } from '@/components/motion/number-ticker'
import { ShareBar } from '@/components/shared/ui-bits'

const SAMPLE_LOADS = [
  { name: 'Split AC · 1.5 ton', detail: '1,500 W · 6 h a day', share: 64, tone: 'primary' as const },
  { name: 'Refrigerator', detail: '150 W · always on', share: 25, tone: 'forest' as const },
  { name: 'Fans and lights', detail: '240 W · 5 h a day', share: 8, tone: 'sky' as const },
  { name: 'Water pump', detail: '750 W · 30 min a day', share: 3, tone: 'sky' as const },
]

export function HeroPreview() {
  return (
    <figure className="relative">
      <div className="rounded-3xl bg-forest p-3 shadow-xl shadow-forest/15 sm:p-4">
        <div className="rounded-2xl bg-card p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-wide text-subtle">
                Estimated monthly usage
              </p>
              <p className="tabular mt-1 font-display text-4xl font-semibold text-forest">
                <NumberTicker value={425} />
                <span className="ml-1.5 text-base font-medium text-subtle">kWh</span>
              </p>
            </div>
            <span className="rounded-full bg-lime px-2.5 py-1 text-[11px] font-semibold text-forest">
              Sample household
            </span>
          </div>

          <div className="mt-5 flex items-baseline justify-between rounded-xl bg-surface px-4 py-3">
            <span className="text-sm text-subtle">Projected bill</span>
            <span className="tabular font-display text-xl font-semibold text-forest">
              <NumberTicker value={13750} prefix="Rs " duration={1100} />
            </span>
          </div>

          <ul className="mt-5 flex flex-col gap-3.5">
            {SAMPLE_LOADS.map((load, index) => (
              <li key={load.name}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-medium text-forest">{load.name}</span>
                  <span className="tabular text-xs text-subtle">{load.share}%</span>
                </div>
                <div className="mt-1.5">
                  <ShareBar share={load.share} tone={load.tone} delay={180 + index * 90} />
                </div>
                <p className="mt-1 text-xs text-subtle">{load.detail}</p>
              </li>
            ))}
          </ul>

          <p className="mt-5 border-t border-border/70 pt-4 text-xs leading-relaxed text-subtle">
            Your appliances and slab rates replace these sample values once you add them.
          </p>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-xs text-subtle">
        Illustrative preview with sample values.
      </figcaption>
    </figure>
  )
}
