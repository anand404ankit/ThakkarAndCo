import Link from "next/link";
import { cacheLife } from "next/cache";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { buttonClass } from "@/components/form";
import { ExternalLinkIcon, MapPinIcon, PhoneIcon } from "@/components/icons";
import { getCurrentUser } from "@/lib/auth";
import { contact } from "@/lib/contact";

const services = [
  {
    title: "Income Tax Returns",
    body: "Preparation and filing of ITRs for individuals, HUFs, firms and companies, with follow-up on refunds and processing.",
  },
  {
    title: "GST",
    body: "GST registration, monthly and quarterly returns (GSTR-1, GSTR-3B) and annual returns, kept on schedule.",
  },
  {
    title: "Notices & assessments",
    body: "Responses to income tax and GST notices, and representation during assessments.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/" aria-label="Thakkar & Co. home">
            <Logo size={40} />
          </Link>
          <nav className="flex items-center gap-4">
            <a href="#contact" className="hidden text-sm font-medium text-ink hover:text-brand sm:inline">
              Contact us
            </a>
            <Suspense fallback={<LoginButton />}>
              <HeaderAction />
            </Suspense>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="reveal mx-auto max-w-5xl px-4 py-16 sm:py-24">
          <p className="font-display text-sm font-medium uppercase tracking-widest text-brand">
            Direct &amp; Indirect Tax
          </p>
          <h1 className="mt-3 max-w-2xl font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Income tax and GST compliance, handled with care.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Thakkar &amp; Co. helps individuals and businesses file on time, stay compliant and
            respond to the tax department with confidence.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#contact" className={buttonClass}>
              Get in touch
            </a>
            <a
              href="#services"
              className="inline-flex items-center justify-center rounded-md border border-line bg-white px-4 py-2 text-sm font-medium text-ink hover:border-brand"
            >
              Our services
            </a>
          </div>
        </section>

        <section id="services" className="scroll-mt-20 border-y border-line bg-white">
          <div className="mx-auto max-w-5xl px-4 py-16">
            <h2 className="reveal font-display text-2xl font-semibold tracking-tight text-ink">Services</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {services.map((s) => (
                <div key={s.title} className="reveal rounded-lg border border-line bg-cream p-5">
                  <h3 className="font-display font-medium text-ink">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="scroll-mt-20 mx-auto max-w-5xl px-4 py-16">
          <div className="reveal">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">Contact us</h2>
            <p className="mt-2 text-muted">Call us or visit the office.</p>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="reveal flex gap-4 rounded-lg border border-line bg-white p-6 shadow-sm">
              <ContactIcon>
                <PhoneIcon className="h-6 w-6" />
              </ContactIcon>
              <div>
                <h3 className="text-sm font-medium uppercase tracking-wide text-muted">Phone</h3>
                <a
                  href={contact.phoneHref}
                  className="mt-1 block font-display text-2xl font-semibold text-ink hover:text-brand"
                >
                  {contact.phoneDisplay}
                </a>
              </div>
            </div>
            <div className="reveal flex gap-4 rounded-lg border border-line bg-white p-6 shadow-sm">
              <ContactIcon>
                <MapPinIcon className="h-6 w-6" />
              </ContactIcon>
              <div>
                <h3 className="text-sm font-medium uppercase tracking-wide text-muted">Office</h3>
                <p className="mt-1 text-ink">Find us on Google Maps for directions.</p>
                <a
                  href={contact.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${buttonClass} mt-4 gap-2`}
                >
                  Open in Google Maps
                  <ExternalLinkIcon className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-muted">
          <Logo size={28} />
          <p>
            © <CurrentYear /> Thakkar &amp; Co. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function ContactIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-white">
      {children}
    </span>
  );
}

function LoginButton() {
  return (
    <Link href="/login" className={buttonClass}>
      Log in
    </Link>
  );
}

/** Signed-in staff get a shortcut to the dashboard instead of "Log in". */
async function HeaderAction() {
  const user = await getCurrentUser();
  if (!user) return <LoginButton />;
  return (
    <Link href="/dashboard" className={buttonClass}>
      Go to dashboard
    </Link>
  );
}

/** Cached so the homepage can stay prerendered; refreshed daily. */
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
