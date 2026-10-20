import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, ArrowRight, Eye, LockKeyhole, Award, Printer, FilePenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeader, Certificate, DemoNotice } from "@/components/gracademics/platform";
import { pageHead } from "@/lib/demo-data";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
export const Route = createFileRoute("/certificates")({
  head: () =>
    pageHead(
      "Certificates",
      "Explore ACADEAR certificate designs and public certificate verification.",
    ),
  component: Certificates,
});
function Certificates() {
  const { user, loading: authLoading } = useAuth();
  const records = useQuery({
    queryKey: ['my-certificates', user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase.from('certificates').select('id,recipient_name,event_title,kind,issued_at,revoked').eq('user_id', user.id).is('canonical_certificate_id', null).order('issued_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });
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
          The design below is a sample, not a real certificate. Issued certificates are available in your account.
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
          {authLoading ? <p className="mt-3 text-sm text-muted-foreground">Loading your account…</p> : user ? (
            records.isLoading ? <p className="mt-3 text-muted-foreground">Loading certificates…</p> :
            records.isError ? <p role="alert" className="mt-3 text-destructive">Could not load your certificates. Please refresh.</p> :
            records.data?.length ? <div className="mt-5 divide-y">{records.data.map((record) => <div key={record.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0 break-words"><h3 className="font-semibold">{record.recipient_name}</h3><p className="mt-1 text-sm">{record.event_title}</p><p className="mt-1 text-xs text-muted-foreground">{record.kind} · {record.revoked ? 'Revoked' : 'Issued'} · {record.id}</p></div><Button variant="outline" asChild><Link to="/certificate/$id" params={{ id: record.id }}><Eye />View / download</Link></Button></div>)}</div> :
            <p className="mt-3 text-sm text-muted-foreground">No certificates issued yet.</p>
          ) : <>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">Sign in to view and download your issued certificates.</p>
          <Button variant="outline" asChild className="mt-5">
            <Link to="/login" search={{ redirect: "/certificates" }}>
              Log in to your account <ArrowRight />
            </Link>
          </Button>
          </>}
        </div>
      </div>
    </Shell>
  );
}
