import PageWrapper from './PageWrapper';
import PageBanner from './PageBanner';

/**
 * Shared layout for legal pages (Privacy, Terms, Cancellation).
 * Renders a banner and a clean, readable prose section: `sections` with headings,
 * or `items`, a plain numbered list.
 */
export default function LegalLayout({ title, image, sections = [], items = [], updated = 'January 2026' }) {
  return (
    <PageWrapper noPad>
      <PageBanner title={title} image={image} crumb={title} />
      <section className="section bg-cream dark:bg-dark">
        <div className="container-x max-w-4xl">
          <p className="mb-7 text-sm sm:mb-10 text-dark/50 dark:text-cream/50">
            Last updated: {updated}
          </p>
          {items.length > 0 && (
            <ol className="space-y-3 sm:space-y-4">
              {items.map((text, i) => (
                <li key={text} className="flex items-start gap-4 rounded-2xl border border-gold/40 bg-white p-4 shadow-soft dark:bg-white/5 sm:p-5">
                  <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold-gradient font-bold text-dark">{i + 1}</span>
                  <p className="pt-1.5 text-[0.95rem] leading-relaxed text-dark/85 dark:text-cream/85 sm:pt-1 sm:text-base">{text}</p>
                </li>
              ))}
            </ol>
          )}
          <div className="space-y-7 sm:space-y-10">
            {sections.map((s, i) => (
              <div key={i}>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-dark dark:text-cream">
                  {i + 1}. {s.heading}
                </h2>
                {s.body.map((p, j) => (
                  <p key={j} className="mt-2 max-sm:text-[0.95rem] text-dark/70 sm:mt-3 dark:text-cream/70 leading-relaxed">
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
