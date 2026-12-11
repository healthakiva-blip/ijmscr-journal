import { JOURNAL } from "@shared/journal";
import { PageHero } from "@/components/PageShell";
import { useState } from "react";
import Layout from "@/components/Layout";
import { Link } from "wouter";
import { Facts } from "@/components/Ruled";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { submitContactForm } from "@/lib/api";
import { Send, Loader2 } from "lucide-react";

export default function Contact() {
  const { toast } = useToast();
  const [sent, setSent] = useState(false);

  const contactMutation = useMutation({
    mutationFn: async (data: Record<string, string>) => {
      return submitContactForm(data);
    },
    onSuccess: () => {
      setSent(true);
      toast({ title: "Message sent successfully" });
    },
    onError: (err: Error) => {
      toast({ title: "Failed to send message", description: err.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    contactMutation.mutate(Object.fromEntries(formData) as Record<string, string>);
  };

  return (
    <Layout>
      <PageHero title="Contact us" lead="Get in touch with the Project Medicine editorial office" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-12 lg:gap-16">
        <section aria-labelledby="contact-details">
          <h2 id="contact-details" className="pm-h2 mb-6">Contact details</h2>
          <Facts
            rows={[
              ["Email", <a key="e" href={`mailto:${JOURNAL.editorialEmail}`} className="pm-link">{JOURNAL.editorialEmail}</a>],
              ["WhatsApp", <a key="w" href={`https://wa.me/${JOURNAL.whatsapp.replace(/\D/g, "")}`} className="pm-link" target="_blank" rel="noopener noreferrer">{JOURNAL.whatsapp}</a>],
              ["Publisher", <>{JOURNAL.publisherLegal.name}<br />{JOURNAL.publisherLegal.address}</>],
              ["Website", <a key="u" href={JOURNAL.publisherUrl} className="pm-link" target="_blank" rel="noopener noreferrer">{JOURNAL.publisherUrl.replace(/^https?:\/\//, "")}</a>],
            ]}
          />
          <h3 className="pm-h3 mt-10 mb-3">Response times</h3>
          <Facts
            mono
            rows={[
              ["General queries", "24–48 hours"],
              ["Submission acknowledgment", "48 hours"],
              ["Review feedback", "2–4 weeks"],
            ]}
          />
          <p className="mt-6 text-ui text-muted-foreground max-w-prose">
            To check a submitted manuscript, use <Link href="/track/" className="pm-link">manuscript tracking</Link>.
          </p>
        </section>

        <section aria-labelledby="contact-form-title">
          {sent ? (
            <div>
              <h2 id="contact-form-title" className="pm-h2 mb-3">Message sent</h2>
              <p className="text-ui text-muted-foreground mb-6 max-w-prose">
                Thank you for contacting Project Medicine. We will respond within 48 hours.
              </p>
              <Button onClick={() => setSent(false)} variant="outline">Send another message</Button>
            </div>
          ) : (
            <>
              <h2 id="contact-form-title" className="pm-h2 mb-6">Send a message</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full name *</Label>
                    <Input id="name" name="name" required placeholder="Your name" data-testid="input-contact-name" className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" name="email" type="email" required placeholder="your@email.com" data-testid="input-contact-email" className="mt-1" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="subject">Subject *</Label>
                  <Select name="subject" required>
                    <SelectTrigger id="subject" className="mt-1" aria-label="Subject" data-testid="select-contact-subject">
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="submission_query">Manuscript submission query</SelectItem>
                      <SelectItem value="status_check">Manuscript status check</SelectItem>
                      <SelectItem value="reviewer_interest">Reviewer expression of interest</SelectItem>
                      <SelectItem value="institutional_partnership">Institutional partnership</SelectItem>
                      <SelectItem value="indexing">Indexing query</SelectItem>
                      <SelectItem value="technical">Technical issue</SelectItem>
                      <SelectItem value="general">General inquiry</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="manuscriptId">Manuscript ID (if applicable)</Label>
                  <Input id="manuscriptId" name="manuscriptId" placeholder="e.g., PM-2027-001" data-testid="input-contact-manuscript-id" className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="message">Message *</Label>
                  <Textarea id="message" name="message" required rows={6} placeholder="Type your message here" data-testid="input-contact-message" className="mt-1" />
                </div>
                <div className="flex justify-end">
                  <Button type="submit" className="gap-2" disabled={contactMutation.isPending} data-testid="button-contact-send">
                    {contactMutation.isPending ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Sending...</>
                    ) : (
                      <><Send className="h-4 w-4" /> Send message</>
                    )}
                  </Button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>
    </Layout>
  );
}
