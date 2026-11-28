import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowDownIcon,
  BookOpenTextIcon,
  CloudSlashIcon,
  DownloadSimpleIcon,
  HardDrivesIcon,
  ListChecksIcon,
  PrinterIcon,
  SparkleIcon,
  TargetIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react/dist/ssr"
import { StoryCheckDemo } from "@/components/marketing/story-check-demo"
import { HeroPen } from "@/components/marketing/hero-pen"
import { InkUnderline, Reveal, Stagger, StaggerItem, Workflow } from "@/components/marketing/motion"
import { ComparisonTable, FaqList, JsonLd, Section, StartButton, TemplateShowcase, type Faq } from "@/components/marketing/blocks"
import { APP_NAME, DESCRIPTION, DONATE_URL, HEADLINE, REPO_URL } from "@/lib/brand"

export const metadata: Metadata = {
  title: { absolute: `${APP_NAME}: free novel writing software that catches your plot holes` },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
}

const FEATURES = [
  {
    icon: ListChecksIcon,
    title: "Story Check",
    text: "Catches a dead character who speaks again, a misspelled name, an age that doesn't add up, eyes that change colour, and plot threads you never closed. Plain rules, no AI.",
  },
  {
    icon: UsersThreeIcon,
    title: "A story bible that stays in sync",
    text: "Characters, places and plot threads, linked from your text with @mentions. See every chapter a character appears in.",
  },
  {
    icon: SparkleIcon,
    title: "Style checks",
    text: "Repeated words, filler words, long sentences, adverbs and passive voice, plus chapter stats: dialogue versus narration and who speaks most.",
  },
  {
    icon: TargetIcon,
    title: "Daily goals and streaks",
    text: "Set a daily word goal and keep a streak going. Deleting words never costs you progress, so editing days still count.",
  },
  {
    icon: PrinterIcon,
    title: "Print-ready books",
    text: "A PDF for Amazon KDP and IngramSpark with the right margins for your page count, mirrored pages, front matter, and a cover with the spine sized for you.",
  },
  {
    icon: BookOpenTextIcon,
    title: "A calm place to write",
    text: "Focus and typewriter modes, version history, comments in the margin, and EPUB and Word export when you need them.",
  },
]

const PRIVACY = [
  {
    icon: HardDrivesIcon,
    title: "Stored in your browser",
    text: "Your chapters, notes and images live in your browser's own storage on this device. There is no account and no server copy.",
  },
  {
    icon: CloudSlashIcon,
    title: "Keeps working offline",
    text: "Install it like an app. Once you've opened a book, you can keep writing it without a connection.",
  },
  {
    icon: DownloadSimpleIcon,
    title: "Backups you control",
    text: "Download a backup file any time, or point it at a folder (in Chrome and Edge) for automatic daily copies, including into a Dropbox or Google Drive folder.",
  },
]

const FAQ: Faq[] = [
  {
    q: "Is it really free?",
    a: "Yes. Every feature is free with no limits on books or words. The project is funded by optional print template packs, sold once.",
  },
  {
    q: "Where is my book stored?",
    a: "In your browser's storage on your own device. Nothing you write is sent to a server. The one exception: if you paste a link in Research, that link (and only the link) is fetched to show a preview.",
  },
  {
    q: "What happens if I clear my browser data?",
    a: "Your books would be deleted, like any local file. Download a backup now and then, or turn on folder backup, and you can restore everything in a minute, on any computer.",
  },
  {
    q: "Does it use AI?",
    a: "No. It never writes for you and never sends your text to an AI. Story Check and the style checks are plain rules that run on your device.",
  },
  {
    q: "Can I publish on Amazon KDP with it?",
    a: "Yes. Export a print-ready PDF interior with fonts embedded and margins set for your page count, plus a matching cover PDF. Always check the proof in KDP's previewer before you publish.",
  },
  {
    q: "Does it work on a phone?",
    a: "It runs in a mobile browser, but it's built for writing on a laptop or desktop with a keyboard.",
  },
]

const UNDERLINED = "plot holes"

/** The headline, with its key words underlined in ink. */
function Headline() {
  const at = HEADLINE.indexOf(UNDERLINED)
  if (at < 0) return <>{HEADLINE}</>
  return (
    <>
      {HEADLINE.slice(0, at)}
      <InkUnderline>{UNDERLINED}</InkUnderline>
      {HEADLINE.slice(at + UNDERLINED.length)}
    </>
  )
}

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: APP_NAME,
          applicationCategory: "LifestyleApplication",
          operatingSystem: "Web browser",
          description: DESCRIPTION,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />

      <section className="mx-auto grid max-w-6xl items-center gap-12 overflow-x-clip px-6 pt-16 pb-12 sm:pt-24 lg:grid-cols-[1fr_1.15fr] lg:pt-32">
        <div className="flex flex-col items-start gap-6">
          <h1 className="font-heading text-4xl leading-[1.1] font-semibold tracking-tight text-foreground sm:text-5xl"><Headline /></h1>
          <p className="max-w-xl font-serif text-lg leading-relaxed text-muted-foreground">
            {APP_NAME} is novel writing software with a story bible that checks your continuity for you. It
            runs in your browser, keeps your book on your device, and exports print-ready files for Amazon KDP.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <StartButton />
            <Link href="#demo" className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
              See it catch a plot hole
              <ArrowDownIcon className="size-3.5" />
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">No account. Nothing to install. Your book stays on your device.</p>
        </div>
        <div id="demo" className="relative scroll-mt-20">
          <StoryCheckDemo />
          {/* Rests above the card's title bar, nib toward the chapter. Large screens only. */}
          <HeroPen className="absolute -top-[190px] -right-6 z-10 hidden h-[260px] w-[440px] lg:block" />
        </div>
      </section>

      <section id="how-it-works" aria-labelledby="how-heading" className="mx-auto max-w-6xl scroll-mt-20 px-6 py-12 sm:py-16">
        <Reveal className="mb-10 max-w-2xl">
          <p className="mb-2 text-sm font-medium text-primary">How it works</p>
          <h2 id="how-heading" className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            From first line to finished paperback
          </h2>
        </Reveal>
        <Workflow />
      </section>

      <Section
        id="features"
        eyebrow="Features"
        title="Everything a novel needs, from first draft to paperback"
        intro="Built for novelists, fantasy and sci-fi writers with a lot of lore to track, and indie authors who publish themselves."
      >
        <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <StaggerItem
              key={f.title}
              className="group rounded-xl border border-border bg-card p-5 transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-foreground/5"
            >
              <f.icon className="mb-3 size-6 text-primary transition-transform duration-300 group-hover:scale-110" weight="duotone" />
              <h3 className="font-heading font-semibold text-foreground">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Section>

      <div className="bg-muted/40">
        <Section
          id="privacy"
          eyebrow="Privacy"
          title="Your book never leaves your device"
          intro="Unpublished work is valuable. It shouldn't sit on someone else's server, or be used to train an AI."
        >
          <Stagger className="grid gap-6 sm:grid-cols-3">
            {PRIVACY.map((p) => (
              <StaggerItem key={p.title}>
                <p.icon className="mb-3 size-6 text-primary" weight="duotone" />
                <h3 className="font-heading font-semibold text-foreground">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
          <p className="mt-8 max-w-2xl text-sm text-muted-foreground">
            The one network call: when you paste a link into Research, the link itself is fetched to show a
            title and image. Your writing is never sent. Read the{" "}
            <Link href="/privacy" className="font-medium text-primary hover:underline">
              privacy page
            </Link>
            .
          </p>
        </Section>
      </div>

      <Section
        id="templates"
        eyebrow="Print templates"
        title="Paperbacks that look professionally typeset"
        intro="Three free interior templates, with fonts that are free to use and embedded in the PDF. Pick one and export."
      >
        <Reveal>
          <TemplateShowcase />
        </Reveal>
      </Section>

      <Section id="compare" eyebrow="Compare" title={`How ${APP_NAME} compares`}>
        <Reveal>
          <ComparisonTable />
        </Reveal>
      </Section>

      <Section id="faq" eyebrow="Questions" title="Good to know">
        <Reveal>
          <FaqList items={FAQ} />
        </Reveal>
      </Section>

      <Reveal className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground">Start your book today</h2>
        <p className="mt-3 text-muted-foreground">Free, private, and ready in a second. No sign-up.</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <StartButton />
        </div>
        {DONATE_URL || REPO_URL ? (
          <p className="mt-6 text-sm text-muted-foreground">
            {DONATE_URL ? (
              <a href={DONATE_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                Support it on Ko-fi
              </a>
            ) : null}
            {DONATE_URL && REPO_URL ? " · " : null}
            {REPO_URL ? (
              <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
                Read the source code
              </a>
            ) : null}
          </p>
        ) : null}
      </Reveal>
    </>
  )
}
