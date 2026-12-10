import { Link } from "wouter";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-28 text-center">
        <div className="pm-mono text-sm text-primary mb-3">404</div>
        <Compass className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
        <h1 className="font-serif text-3xl font-semibold mb-3">Page not found</h1>
        <p className="text-muted-foreground mb-8">The page may have moved, or the link may be mistyped.</p>
        <div className="flex justify-center gap-3">
          <Button asChild><Link href="/">Home</Link></Button>
          <Button asChild variant="outline"><Link href="/articles">Browse articles</Link></Button>
        </div>
      </div>
    </Layout>
  );
}
