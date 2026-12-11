import { Link } from "wouter";
import Layout from "@/components/Layout";

export default function NotFound() {
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <p className="pm-mono text-meta text-muted-foreground mb-4">404</p>
        <h1 className="pm-display text-[2.5rem] sm:text-5xl mb-4">Page not found</h1>
        <p className="text-muted-foreground mb-8 max-w-xl">The page may have moved, or the link may be mistyped.</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-ui">
          <li><Link href="/" className="pm-link inline-block py-2">Home</Link></li>
          <li><Link href="/articles" className="pm-link inline-block py-2">Articles</Link></li>
          <li><Link href="/contact" className="pm-link inline-block py-2">Contact</Link></li>
        </ul>
      </div>
    </Layout>
  );
}
