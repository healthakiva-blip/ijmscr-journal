import Layout from "@/components/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, AlertTriangle, Scale, Eye, FileWarning, UserCheck, RefreshCcw } from "lucide-react";

export default function Ethics() {
  return (
    <Layout>
      <section className="journal-gradient dark:journal-gradient-dark text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h1 className="font-serif text-3xl font-bold mb-2 text-white">Publication Ethics</h1>
          <p className="text-white/80">COPE guidelines and ethical standards</p>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-xl font-bold">Commitment to Ethics</h2>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            IJMSCR is committed to maintaining the highest standards of publication ethics and adheres to the 
            guidelines established by the <strong>Committee on Publication Ethics (COPE)</strong>. All participants 
            in the publication process — authors, reviewers, and editors — are expected to follow these ethical 
            standards to ensure the integrity and trust of published research.
          </p>
        </section>

        <div className="grid sm:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-5">
              <UserCheck className="h-5 w-5 text-primary mb-2" />
              <h3 className="font-semibold text-sm mb-2">Author Responsibilities</h3>
              <ul className="text-sm text-muted-foreground space-y-1.5">
                <li>• Submit original work not published or under consideration elsewhere</li>
                <li>• Provide accurate data and report findings honestly</li>
                <li>• Disclose all financial and personal conflicts of interest</li>
                <li>• Obtain ethics committee approval for human/animal studies</li>
                <li>• Ensure proper informed consent from research participants</li>
                <li>• Acknowledge all sources and cite references properly</li>
                <li>• List all contributing authors and not include ghost/gift authors</li>
                <li>• Declare plagiarism-free status and keep similarity below 15%</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <Eye className="h-5 w-5 text-primary mb-2" />
              <h3 className="font-semibold text-sm mb-2">Peer Review Process</h3>
              <ul className="text-sm text-muted-foreground space-y-1.5">
                <li>• All manuscripts undergo <strong>double-blind peer review</strong></li>
                <li>• At least two independent reviewers evaluate each manuscript</li>
                <li>• Reviewers assess scientific validity, methodology, and novelty</li>
                <li>• Reviews are confidential and objective</li>
                <li>• Reviewers must disclose any conflicts of interest</li>
                <li>• Reviewers must not use unpublished data from manuscripts</li>
                <li>• Editorial decisions are based on reviewer recommendations</li>
                <li>• Typical review timeline: 2–4 weeks</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <Scale className="h-5 w-5 text-primary mb-2" />
              <h3 className="font-semibold text-sm mb-2">Editorial Responsibilities</h3>
              <ul className="text-sm text-muted-foreground space-y-1.5">
                <li>• Editors make fair and unbiased decisions based on scientific merit</li>
                <li>• Editorial independence is maintained from publisher interests</li>
                <li>• Manuscripts are evaluated regardless of author's race, gender, institution, or nationality</li>
                <li>• Editors maintain confidentiality of submitted manuscripts</li>
                <li>• Conflicts of interest are managed through recusal</li>
                <li>• COPE flowcharts are followed for suspected misconduct</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <FileWarning className="h-5 w-5 text-primary mb-2" />
              <h3 className="font-semibold text-sm mb-2">Plagiarism Policy</h3>
              <ul className="text-sm text-muted-foreground space-y-1.5">
                <li>• All manuscripts are screened using plagiarism detection software</li>
                <li>• Maximum acceptable similarity index: <strong>15%</strong> (excluding references and standard methodology)</li>
                <li>• Manuscripts exceeding the limit are returned for revision</li>
                <li>• Proven plagiarism leads to immediate rejection</li>
                <li>• Post-publication plagiarism results in article retraction</li>
                <li>• Authors' institutions may be notified in serious cases</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <RefreshCcw className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-xl font-bold">Retraction & Correction Policy</h2>
          </div>
          <div className="text-sm text-muted-foreground space-y-3">
            <p>IJMSCR follows COPE guidelines for handling retractions and corrections:</p>
            <ul className="space-y-1.5">
              <li><strong>Erratum:</strong> Minor errors that do not affect findings are corrected via an erratum notice linked to the original article.</li>
              <li><strong>Corrigendum:</strong> Author-initiated corrections for significant errors in data or interpretation.</li>
              <li><strong>Retraction:</strong> Articles found to contain fabricated data, proven plagiarism, or major ethical violations are retracted with a public notice.</li>
              <li><strong>Expression of Concern:</strong> Published when an investigation is ongoing but concerns exist about an article's integrity.</li>
            </ul>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-xl font-bold">Reporting Misconduct</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            If you suspect ethical misconduct related to any manuscript published or under review in IJMSCR, 
            please report it to the Editor-in-Chief at{" "}
            <a href="mailto:support@akivahealth.com" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
              support@akivahealth.com
            </a>
            . All reports are handled confidentially and investigated thoroughly following COPE guidelines.
          </p>
        </section>

        <Card className="bg-muted/30">
          <CardContent className="p-5 text-center">
            <p className="text-sm text-muted-foreground">
              IJMSCR is a member of and adheres to the principles of the{" "}
              <a href="https://publicationethics.org/" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                Committee on Publication Ethics (COPE)
              </a>
              {" "}and the{" "}
              <a href="https://www.icmje.org/" className="text-primary hover:underline" target="_blank" rel="noopener noreferrer">
                International Committee of Medical Journal Editors (ICMJE)
              </a>
              {" "}recommendations.
            </p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
