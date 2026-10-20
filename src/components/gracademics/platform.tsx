import { QRCodeSVG } from "qrcode.react";
import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Search,
  Menu,
  X,
  Bookmark,
  Code2,
  BriefcaseBusiness,
  Trophy,
  BrainCircuit,
  GraduationCap,
  MapPin,
  Users,
  CalendarDays,
  Globe2,
  Leaf,
  ShieldCheck,
  Rocket,
  HeartHandshake,
  Check,
  Info,
  Wheat,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthAction } from "./auth-action";
import logo from "@/assets/acadear-symbol.png.asset.json";
import wordmark from "@/assets/acadear-wordmark.png.asset.json";
import { CertIcon, CertSeal } from "./cert-art";
import certSymbol from "@/assets/acadear-splash-symbol.png.asset.json";
import { opportunities, students } from "@/lib/demo-data";
import { CATEGORIES } from "@/lib/categories";
import { useAuth } from "@/lib/auth";
import { openInstallPrompt } from "./install-prompt";
import { ReminderBell } from "@/components/gracademics/reminders";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { continuationPath } from "@/lib/student-profile";
import { resolveStudentLogin } from "@/lib/login-destination";
export const iconMap = {
  code: Code2,
  briefcase: BriefcaseBusiness,
  trophy: Trophy,
  brain: BrainCircuit,
  graduation: GraduationCap,
  leaf: Leaf,
};
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Acadear home">
      <img src={logo.url} alt="" width={39} height={41} />
      <div>
        <div className="brand-name">ACADEAR</div>
        <div className="brand-tagline">Learn · Collaborate · Build</div>
      </div>
    </Link>
  );
}
const nav = [
  { label: "Home", to: "/" },
  { label: "Opportunities", to: "/opportunities" },
  { label: "For You", to: "/for-you" },
  { label: "Quizzes", to: "/quizzes" },
  { label: "Teams", to: "/teams" },
  { label: "Startups", to: "/startups" },
  { label: "Certificates", to: "/certificates" },
  { label: "Mentors", to: "/mentors" },
  { label: "About", to: "/about" },
] as const;
export function Shell({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const location = useLocation();
  return (
    <>
      <header className="site-header">
        <div className="site-container flex items-center justify-between gap-5">
          <Brand />
          <nav className="desktop-nav flex items-center gap-6" aria-label="Main navigation">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={`nav-link ${location.pathname === n.to ? "active" : ""}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              asChild
              title="Search opportunities"
              className="hidden sm:inline-flex"
            >
              <Link to="/opportunities">
                <Search className="text-muted-foreground" />
              </Link>
            </Button>
            <ReminderBell />
            <AccountMenu />
            <Button
              variant="ghost"
              size="icon"
              aria-label={menu ? "Close menu" : "Open menu"}
              onClick={() => setMenu(!menu)}
              className="header-menu-toggle"
            >
              {menu ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        {menu && (
          <nav
            className="mobile-nav absolute left-0 top-full z-30 w-full border-b bg-background px-6 py-4 shadow-sm"
            aria-label="Mobile navigation"
          >
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setMenu(false)}
                className="block border-b py-3 text-sm text-foreground"
              >
                {n.label}
              </Link>
            ))}
            <div className="grid grid-cols-2 gap-x-4 border-b py-3">
              {CATEGORIES.map((c) => (
                <Link
                  key={c.slug}
                  to="/$category"
                  params={{ category: c.slug }}
                  onClick={() => setMenu(false)}
                  className="py-2 text-xs text-foreground"
                >
                  {c.label}
                </Link>
              ))}
            </div>
            <Link to="/host" className="block border-b py-3 text-primary">
              Host an Event (free)
            </Link>
            <Link to="/dashboard" className="block py-3 text-primary">
              My Activity
            </Link>
          </nav>
        )}
      </header>
      <main>{children}</main>
      <Footer />
    </>
  );
}
function AccountMenu() {
  const { user, isAdmin, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();
  const here = useLocation().pathname;
  // Saved completion, not an old signup marker, decides whether onboarding is needed.
  useEffect(() => {
    if (!user || ["/login", "/signup", "/forgot-password", "/reset-password", "/profile-setup", "/my-profile"].includes(here)) return;
    let cancelled = false;
    const requested = sessionStorage.getItem("post_login");
    resolveStudentLogin(user.id, requested ?? here).then(to => {
      if (cancelled || to === here) return;
      if (to === "/profile-setup") navigate({ to, search: { redirect: continuationPath(requested ?? here) }, replace: true });
      else navigate({ to, replace: true });
    }).catch(() => { /* A failed read must never send an existing learner to onboarding. */ });
    return () => { cancelled = true; };
  }, [user?.id, here, navigate]);
  if (loading) return <div className="h-9 w-20" />;
  if (!user)
    return (
      <>
        <Button variant="ghost" size="sm" asChild className="hidden lg:inline-flex">
          <Link to="/login" search={{ redirect: here }}>Log in</Link>
        </Button>
        <Button size="sm" asChild>
          <Link to="/signup" search={{ redirect: here }}>
            Sign up <ArrowRight />
          </Link>
        </Button>
      </>
    );
  const name = (user.user_metadata?.["full_name"] as string) || user.email || "Account";
  const signOut = async () => {
    setOpen(false);
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", replace: true });
  };
  return (
    <div className="relative flex items-center gap-2">
      <Button size="sm" asChild className="hidden md:inline-flex">
        <Link to="/host">Host an Event</Link>
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="Account menu"
        onClick={() => setOpen(!open)}
        className="rounded-full font-semibold"
      >
        {name.slice(0, 1).toUpperCase()}
      </Button>
      {open && (
        <div className="absolute right-0 top-12 z-40 w-56 rounded-lg border bg-background p-2 text-sm shadow-sm">
          <p className="truncate px-3 py-2 text-xs text-muted-foreground">{name}</p>
          <Link to="/my-profile" className="block rounded px-3 py-2 hover:bg-muted" onClick={() => setOpen(false)}>My Student Profile</Link>
          <Link
            to="/dashboard"
            className="block rounded px-3 py-2 hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            My Activity
          </Link>
          <Link
            to="/dashboard"
            search={{ tab: "saved" }}
            className="block rounded px-3 py-2 hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Saved Opportunities
          </Link>
          <Link
            to="/dashboard"
            search={{ tab: "hosted" }}
            className="block rounded px-3 py-2 hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            My Hosted Events
          </Link>
          <Link
            to="/reminders"
            className="block rounded px-3 py-2 hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Deadline Reminders
          </Link>
          <Link
            to="/host"
            className="block rounded px-3 py-2 hover:bg-muted"
            onClick={() => setOpen(false)}
          >
            Host an Event
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className="block rounded px-3 py-2 hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              Review listings
            </Link>
          )}
          <button
            type="button"
            className="block w-full rounded px-3 py-2 text-left hover:bg-muted"
            onClick={() => { setOpen(false); openInstallPrompt(); }}
          >
            Install app
          </button>
          <button
            type="button"
            className="block w-full rounded px-3 py-2 text-left hover:bg-muted"
            onClick={signOut}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="footer-grid">
          <div>
            <Brand />
            <p className="mt-4 max-w-64 text-xs leading-6 text-muted-foreground">
              A space for curious students to discover possibilities, find their people and build
              what comes next.
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <Link to="/opportunities">Opportunities</Link>
            <Link to="/teams">Find Teammates</Link>
            <Link to="/startups">Startup Launchpad</Link>
            <Link to="/mentors">Mentors</Link>
          </div>
          <div>
            <h4>ACADEAR</h4>
            <Link to="/about">About us</Link>
            <Link to="/certificates">Certificates</Link>
            <Link to="/verify-certificate">Certificate Verification</Link>
            <Link to="/help">Help & Contact</Link>
            <a href="#" onClick={(e) => { e.preventDefault(); openInstallPrompt(); }}>Install App</a>
          </div>
          <div>
            <h4>Community & Trust</h4>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/guidelines">Community Guidelines</Link>
            <Link to="/report">Report a Problem</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 ACADEAR. All rights reserved.</span>
          <span>
            Learn · Collaborate · Build <span className="mx-3">|</span> Made for your next chapter.
          </span>
        </div>
      </div>
    </footer>
  );
}
export function PageHeader({
  title,
  description,
  kicker,
  action,
}: {
  title: string;
  description: string;
  kicker?: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div className="site-container flex flex-wrap items-center justify-between gap-5">
        <div>
          {kicker && <div className="section-kicker">{kicker}</div>}
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {action}
      </div>
    </div>
  );
}
export function DemoNotice({ children }: { children?: ReactNode }) {
  return (
    <div className="info-banner">
      <Info className="mt-1 size-4 shrink-0" />
      <span>
        {children ||
          "Demo collection — these sample listings are not active opportunities. Always check the official source before applying."}
      </span>
    </div>
  );
}
export function OpportunityCard({
  opportunity: o,
}: {
  opportunity: (typeof opportunities)[number];
}) {
  const Icon = iconMap[o.icon as keyof typeof iconMap] || Code2;
  return (
    <article className="opportunity-card">
      <div className="flex items-start justify-between gap-2">
        <div className={`opportunity-logo ${o.tone}`}>
          <Icon size={23} />
        </div>
        <div className="flex items-center gap-2">
          <span className={`type-tag ${o.tone}`}>{o.type}</span>
          <AuthAction
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground"
            title="Save opportunity"
            returnTo="/opportunities"
            demo={{
              title: "This is a demo listing",
              description: "Sample listings can't be saved. Open a real opportunity to save or register.",
              link: { to: "/opportunities", label: "Browse opportunities" },
            }}
          >
            <Bookmark />
          </AuthAction>
        </div>
      </div>
      <h3>
        <Link to="/opportunities/$id" params={{ id: o.id }}>
          {o.title}
        </Link>
      </h3>
      <div className="organizer">
        {o.organizer} <span className="ml-1 demo-label">Demo</span>
      </div>
      <div className="card-meta">
        <Globe2 />
        {o.mode} <span className="mx-1">·</span>
        <MapPin />
        {o.location}
      </div>
      <div className="card-meta">
        <GraduationCap />
        {o.eligibility}
      </div>
      <div className="card-bottom">
        <p>
          <CalendarDays className="mr-1 inline size-3" /> Closes{" "}
          <strong>{o.deadline.split(" 2026")[0]}</strong>
        </p>
        <Link className="text-link" to="/opportunities/$id" params={{ id: o.id }}>
          View details <ArrowUpRight size={13} />
        </Link>
      </div>
    </article>
  );
}
export function StudentCard({ student: s }: { student: (typeof students)[number] }) {
  return (
    <article className="student-card">
      <div className="flex items-center gap-3">
        <div className={`avatar-initials ${s.tone}`}>{s.initials}</div>
        <div>
          <h3 className="text-sm font-semibold">
            {s.name} <span className="ml-1 demo-label">Demo</span>
          </h3>
          <p className="mt-1 text-[10px] text-muted-foreground">
            {s.college} · {s.year}
          </p>
        </div>
      </div>
      <p className="mt-4 text-xs font-medium">{s.role}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {s.skills.map((skill) => (
          <span key={skill} className="skill-tag">
            {skill}
          </span>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between border-t pt-3">
        <span className="flex items-center gap-1.5 text-[10px] text-success">
          <span className="h-1.5 w-1.5 rounded-full bg-success" /> Open to collaborate
        </span>
        <Link to="/teams/$id" params={{ id: s.id }} className="text-link">
          View profile <ArrowUpRight size={12} />
        </Link>
      </div>
    </article>
  );
}
export type CertificateData = {
  id: string;
  recipient_name: string;
  kind: string;
  event_title: string;
  organizer: string;
  event_dates: string | null;
  mode: string | null;
  eligibility: string | null;
  score?: string | null;
  revoked?: boolean;
};
export function Certificate({
  mini = false,
  type = "Participation",
  data,
  draft,
}: {
  mini?: boolean;
  type?: string;
  data?: CertificateData;
  draft?: { description: string; learner: string; course: string };
}) {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / 1120 || 1);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  if (data) type = data.kind;
  const certId = data?.id ?? "ACA-DEMO-000001";
  return (
    <div ref={boxRef} className={`certificate ${mini ? "certificate-mini" : ""}`} style={{ ["--cert-scale" as string]: scale }}>
      <div className="cert-canvas">
      <span className="cert-ribbon cert-ribbon-tl" aria-hidden="true" />
      <span className="cert-ribbon cert-ribbon-br" aria-hidden="true" />
      <div className="cert-sheet">
        <div className="cert-watermark" aria-hidden="true">
          <img src={certSymbol.url} alt="" />
        </div>
        <header className="cert-top">
          <div className="cert-brand">
            <img className="cert-brand-symbol" src={certSymbol.url} alt="" />
            <div>
              <img className="cert-brand-word" src={wordmark.url} alt="ACADEAR" />
              <p className="cert-brand-tag">Learn&nbsp;&nbsp;•&nbsp;&nbsp;Collaborate&nbsp;&nbsp;•&nbsp;&nbsp;Build</p>
            </div>
          </div>
          <p className="cert-id">
            {data ? "Certificate ID" : "Sample Certificate ID"}
            <br />
            <span>{certId}</span>
          </p>
        </header>
        <div className="cert-main">
          <h2>Certificate of {type}</h2>
          <p className="cert-intro">This is to certify that</p>
          <div className="recipient">{data?.recipient_name ?? draft?.learner ?? "Recipient Name"}</div>
          <p className="cert-copy">
            {type === "Participation"
              ? "has successfully participated in the"
              : type === "Completion"
                ? "has successfully completed the"
                : type === "Achievement"
                  ? "is recognized for outstanding achievement in the"
                  : "is recognized for valuable contribution to the"}
          </p>
          <div className="event-name">{data?.event_title ?? draft?.course ?? "Hack the Future – Student Hackathon"}</div>
          <p className="cert-organizer">organized by <strong>{data?.organizer ?? "Acadear"}</strong></p>
          <p className="cert-description">
            {draft?.description || "This certificate acknowledges your active participation, dedication and valuable contribution to the event."}
          </p>
        </div>
        <div className="cert-details">
          <div>
            <CertIcon kind="date" />
            <p>
              <span>Event Date</span>
              <strong>{data ? data.event_dates || "—" : "16 Sep 2026 – 17 Sep 2026"}</strong>
            </p>
          </div>
          <div>
            <CertIcon kind="mode" />
            <p>
              <span>Mode</span>
              <strong>{data?.mode ?? "Online"}</strong>
            </p>
          </div>
          <div>
            <CertIcon kind="people" />
            <p>
              <span>Eligibility</span>
              <strong>{data ? data.eligibility || "Open" : "College Students"}</strong>
            </p>
          </div>
        </div>
        <footer className="cert-bottom">
          <div className="cert-signature">
            <span className="cert-signature-script">{data ? data.organizer : "Issuer Name"}</span>
            <span className="cert-signature-rule" />
            <strong>{data ? data.organizer : "Issuer Name"}</strong>
            <span>
              {data ? (data.score ? `Score ${data.score}` : "Issuing Organizer") : "Event Coordinator"}
              <br />
              {data ? "Acadear" : "Acadear (sample)"}
            </span>
          </div>
          <CertSeal />
          <div className="cert-verification">
            <QRCodeSVG
              value={`${origin}/verify-certificate?id=${certId}`}
              size={128}
              fgColor="currentColor"
              className="cert-qr"
            />
            <p>
              Scan to verify
              <br />
              this certificate
              <br />
              <em>{origin ? (new URL(origin).hostname.split(".")[0] ?? "acadear").replace(/^(id-)?preview--/, "") : "acadear"}/verify</em>
            </p>
          </div>
        </footer>
        {!data && <div className="cert-demo">DEMO — NOT A REAL CERTIFICATE</div>}
        {data?.revoked && <div className="cert-demo">REVOKED</div>}
        <p className="cert-tagline">ACADEAR&nbsp;&nbsp;•&nbsp;&nbsp;BUILDING TOMORROW’S LEADERS</p>
      </div>
      </div>
    </div>
  );
}
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <Search />
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
export function HomeExtras() {
  return (
    <>
      <div className="community-band">
        <section className="site-container section">
          <div className="section-heading">
            <div>
              <div className="section-kicker">FIND YOUR PEOPLE</div>
              <h2>Great projects start with great teams.</h2>
              <p>Different skills. Shared ambition. Find the people who bring out your best.</p>
            </div>
            <Link to="/teams" className="text-link">
              Find teammates <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {students.map((s) => (
              <StudentCard key={s.id} student={s} />
            ))}
          </div>
        </section>
      </div>
      <section className="site-container feature-band">
        <div>
          <div className="section-kicker">FROM WHAT IF TO WHAT'S NEXT</div>
          <h2>Your idea deserves a team.</h2>
          <p>
            Share your vision, meet cofounders and collaborators, and take the first step toward
            something that matters.
          </p>
          <Button className="mt-5" asChild>
            <Link to="/startups">
              Explore Startup Launchpad <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="launch-art">
          <div className="launch-icon">
            <Rocket />
          </div>
          <div>
            <div className="mini-feature">
              <HeartHandshake size={16} className="text-primary" />
              Find your cofounder
            </div>
            <div className="mini-feature">
              <Users size={16} className="text-success" />
              Build your dream team
            </div>
            <div className="mini-feature">
              <Leaf size={16} className="text-primary" />
              Grow your next big idea
            </div>
          </div>
        </div>
      </section>
      <div className="community-band">
        <section className="site-container feature-band">
          <Certificate mini />
          <div>
            <div className="section-kicker">YOUR WORK. RECOGNIZED.</div>
            <h2>Make your achievements verifiable.</h2>
            <p>
              Meaningful participation deserves meaningful recognition. Discover certificates with a
              clear record of who issued them and why.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/verify-certificate">
                  <ShieldCheck />
                  Verify a certificate
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/certificates">
                  Explore certificates <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </div>
      <section className="site-container section">
        <div className="section-heading">
          <div>
            <div className="section-kicker">YOUR NEXT CHAPTER STARTS HERE</div>
            <h2>A little curiosity. A world of possibilities.</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {[
            {
              n: "01",
              icon: Search,
              title: "Discover an opportunity",
              copy: "Find something that sparks your curiosity.",
            },
            {
              n: "02",
              icon: Users,
              title: "Find your people",
              copy: "Connect with complementary skills.",
            },
            {
              n: "03",
              icon: Rocket,
              title: "Make something meaningful",
              copy: "Participate, collaborate and bring ideas to life.",
            },
            {
              n: "04",
              icon: ShieldCheck,
              title: "Showcase your growth",
              copy: "Celebrate genuine work and achievements.",
            },
          ].map((step) => (
            <div key={step.n}>
              <div className="mb-4 flex items-center gap-3 text-primary">
                <step.icon size={21} />
                <span className="text-[10px] text-muted-foreground">{step.n}</span>
              </div>
              <h3 className="text-xs font-semibold">{step.title}</h3>
              <p className="mt-2 text-[11px] leading-6 text-muted-foreground">{step.copy}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
