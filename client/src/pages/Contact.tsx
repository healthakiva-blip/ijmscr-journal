import { JOURNAL } from "@shared/journal";
import { useState } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { submitContactForm } from "@/lib/api";
import { Mail, MapPin, Phone, Globe, Send, Loader2, CheckCircle } from "lucide-react";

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
      <section className="journal-gradient dark:journal-gradient-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-semibold mb-2 text-white">Contact us</h1>
          <p className="text-white/80">Get in touch with the Project Medicine editorial office</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact info */}
          <div className="space-y-4">
            <Card>
              <CardContent className="p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-semibold text-sm">Email</h3>
                    <a href="mailto:support@akivahealth.com" className="inline-block py-0.5 text-sm text-primary hover:underline">
                      support@akivahealth.com
                    </a>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      For submissions, queries, and general correspondence
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-semibold text-sm">WhatsApp</h3>
                    <a href="https://wa.me/917801009912" className="inline-block py-0.5 text-sm text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                      +91-7801009912
                    </a>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Quick queries and manuscript status
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-semibold text-sm">Publisher</h3>
                    <p className="text-sm text-muted-foreground">
                      {JOURNAL.publisherLegal.name}<br />
                      {JOURNAL.publisherLegal.address}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Globe className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <div>
                    <h3 className="font-semibold text-sm">Website</h3>
                    <a href={JOURNAL.publisherUrl} className="inline-block py-0.5 text-sm text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                      {JOURNAL.publisherUrl.replace(/^https?:\/\//, "")}
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="pm-ink text-white border-0">
              <CardContent className="p-5">
                <h3 className="font-semibold mb-2">Manuscript status</h3>
                <p className="text-sm text-white">
                  To check the status of your submitted manuscript, email us with your Manuscript ID 
                  (e.g., PM-2027-001) at support@akivahealth.com
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <h3 className="font-semibold text-sm mb-2">Response time</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex justify-between">
                    <span>General queries</span>
                    <span className="font-medium">24–48 hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Submission acknowledgment</span>
                    <span className="font-medium">48 hours</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Review feedback</span>
                    <span className="font-medium">2–4 weeks</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Contact form */}
          <div className="lg:col-span-2">
            {sent ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 mb-4">
                    <CheckCircle className="h-8 w-8" />
                  </div>
                  <h2 className="font-serif text-xl font-semibold mb-2">Message sent</h2>
                  <p className="text-muted-foreground text-sm mb-4">
                    Thank you for contacting Project Medicine. We will respond within 48 hours.
                  </p>
                  <Button onClick={() => setSent(false)} variant="outline">Send another message</Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Send a message</CardTitle>
                  <CardDescription>Fill out the form below and we'll get back to you.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Full Name *</Label>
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
                        <SelectTrigger className="mt-1" aria-label="Subject" data-testid="select-contact-subject">
                          <SelectValue placeholder="Select subject" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="submission_query">Manuscript Submission Query</SelectItem>
                          <SelectItem value="status_check">Manuscript Status Check</SelectItem>
                          <SelectItem value="reviewer_interest">Reviewer Expression of Interest</SelectItem>
                          <SelectItem value="institutional_partnership">Institutional Partnership</SelectItem>
                          <SelectItem value="indexing">Indexing Query</SelectItem>
                          <SelectItem value="technical">Technical Issue</SelectItem>
                          <SelectItem value="general">General Inquiry</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="manuscriptId">Manuscript ID (if applicable)</Label>
                      <Input id="manuscriptId" name="manuscriptId" placeholder="e.g., PM-2027-001" data-testid="input-contact-manuscript-id" className="mt-1" />
                    </div>
                    <div>
                      <Label htmlFor="message">Message *</Label>
                      <Textarea id="message" name="message" required rows={5} placeholder="Type your message here..." data-testid="input-contact-message" className="mt-1" />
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
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
