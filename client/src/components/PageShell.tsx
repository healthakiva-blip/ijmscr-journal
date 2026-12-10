import Seam from "@/components/motion/Seam";
import Ecg from "@/components/vfx/Ecg";
import Layout from "@/components/Layout";

export function PageHero({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <>
    <section className="pm-ink pm-grain text-white overflow-hidden isolate">
      <div className="pm-mesh" aria-hidden="true" />
      <Ecg className="absolute bottom-0 left-0 w-full h-8 opacity-60 pointer-events-none" beats={12} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="pm-eyebrow text-sky-200 mb-3">{eyebrow}</div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-white mb-3">{title}</h1>
        {lead && <p className="text-white/75 max-w-3xl">{lead}</p>}
      </div>
    </section>
      <Seam from="inkBottom" to="page" />
    </>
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
      <PageHero eyebrow={eyebrow} title={title} lead={lead} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-[220px_1fr] gap-12">
        <aside className="hidden lg:block">
          {sections && (
            <nav className="sticky top-24 text-sm" aria-label="Sections">
              <div className="pm-eyebrow text-muted-foreground mb-3">On this page</div>
              <ul className="pm-toc space-y-1.5">
                {sections.map(([id, label]) => (
                  <li key={id}><a href={`#${id}`} className="text-muted-foreground hover:text-primary">{label}</a></li>
                ))}
              </ul>
            </nav>
          )}
        </aside>
        <div className="pm-prose max-w-3xl">
          {children}
          {updated && <p className="pm-mono text-xs text-muted-foreground mt-12">Last updated: {updated}</p>}
        </div>
      </div>
    </Layout>
  );
}

export function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 mb-12">
      <h2 className="font-serif text-2xl font-semibold mb-4">{title}</h2>
      <div className="space-y-4 text-[15px] leading-relaxed text-foreground/85">{children}</div>
    </section>
  );
}
