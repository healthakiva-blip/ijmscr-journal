import Layout from "@/components/Layout";

/**
 * Page masthead, set on the paper itself: a muted label, the title in the display serif and a lead
 * paragraph, closed by a hairline. No banner, no image: the type carries the page.
 */
export function PageHero({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-10 sm:pt-20 sm:pb-14">
        {eyebrow && <p className="pm-eyebrow mb-5">{eyebrow}</p>}
        <h1 className="pm-display text-[2.5rem] sm:text-5xl lg:text-[3.5rem] max-w-4xl">{title}</h1>
        {lead && <p className="mt-6 text-lg leading-relaxed text-muted-foreground max-w-2xl">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

/** Long-form policy page with a sticky section index */
export default function PageShell({
  eyebrow, title, lead, sections, updated, children,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  sections?: Array<[string, string]>;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <Layout>
      <PageHero eyebrow={eyebrow} title={title} lead={lead}>
        {updated && <p className="pm-mono text-meta text-muted-foreground mt-6">Last updated: {updated}</p>}
      </PageHero>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-[220px_1fr] gap-12">
        {sections && (
          <details className="lg:hidden border-y pm-ruled py-3 text-ui">
            <summary className="cursor-pointer min-h-11 flex items-center font-medium">Contents</summary>
            <nav aria-label="Sections (mobile)">
              <ul className="pb-2">
                {sections.map(([id, label]) => (
                  <li key={id}><a href={`#${id}`} className="pm-link inline-block py-2">{label}</a></li>
                ))}
              </ul>
            </nav>
          </details>
        )}
        <aside className="hidden lg:block">
          {sections && (
            <nav className="sticky top-24 text-sm" aria-label="Sections">
              <div className="pm-eyebrow mb-3">On this page</div>
              <ul className="pm-toc space-y-1.5">
                {sections.map(([id, label]) => (
                  <li key={id}><a href={`#${id}`} className="text-muted-foreground hover:text-foreground">{label}</a></li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
        <div className="pm-prose max-w-3xl">
          {children}
        </div>
      </div>
    </Layout>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 mb-12">
      <h2 className="pm-h2 mb-4">{title}</h2>
      <div className="space-y-4 text-ui leading-relaxed text-foreground/85">{children}</div>
    </section>
  );
}
