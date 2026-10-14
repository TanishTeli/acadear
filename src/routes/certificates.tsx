import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, ArrowRight, Eye, LockKeyhole, Award, Printer, FilePenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader, Certificate, DemoNotice } from "@/components/gracademics/platform";
import { pageHead } from "@/lib/demo-data";
export const Route = createFileRoute("/certificates")({
  head: () =>
    pageHead(
      "Certificates",
      "Explore ACADEAR certificate designs and public certificate verification.",
    ),
  component: Certificates,
});
function Certificates() {
  return (
    <Shell>
      <PageHeader
        title="Your achievements. A meaningful record."
        kicker="ACADEAR CERTIFICATES"
        description="Participation, completion, achievement and contribution — recognition grounded in genuine work."
        action={
          <Button asChild>
            <Link to="/verify-certificate">
              <ShieldCheck />
              Verify a certificate
            </Link>
          </Button>
        }
      />
      <div className="site-container page-main">
        <DemoNotice>
          Certificate design preview only. No genuine certificates have been issued, and the
          verification service is not connected yet.
        </DemoNotice>
        <div className="mt-9 grid items-center gap-10 md:grid-cols-[1.2fr_1fr]">
          <Certificate />
          <div>
            <div className="section-kicker">BUILT AROUND YOUR BRAND</div>
            <h2 className="text-2xl font-semibold">Recognition you can be proud of.</h2>
            <p className="mt-4 text-sm leading-8 text-muted-foreground">
              A clean, purple-and-white certificate inspired by your supplied format, with your name
              and the event at its heart.
            </p>
            <div className="mt-5 space-y-4">
              {[
                { icon: Award, text: "Four meaningful certificate types" },
                { icon: LockKeyhole, text: "Official issuance reserved for authorized organizers" },
                { icon: Printer, text: "Landscape A4 print layout" },
              ].map((x) => (
                <p key={x.text} className="flex items-center gap-3 text-xs text-muted-foreground">
                  <x.icon size={17} className="text-primary" />
                  {x.text}
                </p>
              ))}
            </div>
            <Button className="mt-6" asChild>
              <Link to="/certificate-preview">
                <Eye />
                Preview sample certificate <ArrowRight />
              </Link>
            </Button>
            <Button className="mt-3" variant="outline" asChild>
              <Link to="/certificate-preview"><FilePenLine /> Write a personalized description</Link>
            </Button>
          </div>
        </div>
        <div className="mt-12 border-t pt-8">
          <h2 className="text-xl font-semibold">My certificates</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            No personal certificates are available in this preview. Connect your student account to
            access genuine records when issuance is enabled.
          </p>
          <Button variant="outline" asChild className="mt-5">
            <Link to="/login">
              Log in to your account <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </Shell>
  );
}
