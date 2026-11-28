"use client"

import { motion, type Variants } from "motion/react"
import { ArrowRightIcon, CheckIcon, FireIcon, PlusIcon, XIcon } from "@phosphor-icons/react/dist/ssr"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { PageShell } from "@/components/layout/page-shell"
import { useCurrentProject } from "@/components/project/project-context"
import { GuardedLink } from "@/components/project/navigation-guard"
import { useGoalProgress, useProjectHome } from "@/lib/store/hooks"
import { buildChecklist, markOnboarding, type ChecklistStep, type HomeChapter } from "@/lib/store/home"
import {
  SECTION_DEFS,
  SECTION_HINT,
  projectTypeLabel,
  sectionLabel,
  sectionLabelSingular,
} from "@/lib/project-config"
import { relativeTime } from "@/lib/format"

const EASE = [0.22, 1, 0.36, 1] as const

const list: Variants = { show: { transition: { staggerChildren: 0.05 } } }
const item: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } },
}

export function ProjectHome() {
  const project = useCurrentProject()
  const home = useProjectHome(project.id)
  const goal = useGoalProgress(project.id)
  if (!home) return null

  const base = `/projects/${project.id}`
  const singular = sectionLabelSingular("chapters", project.type)
  const chaptersLabel = sectionLabel("chapters", project.type)
  const steps = buildChecklist(project, home)
  const showChecklist = !home.flags.dismissed && steps.some((s) => !s.done)
  const recent = [...home.chapters].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3)
  const target = project.targetWordCount ?? 0

  return (
    <PageShell width="prose" className="max-w-4xl">
      <title>{project.title}</title>
      <motion.div initial="hidden" animate="show" variants={list} className="flex flex-col gap-8">
        {/* Header: what this book is, and the one thing to do next. */}
        <motion.header variants={item} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <p className="text-xs font-medium tracking-wide text-primary uppercase">{projectTypeLabel(project.type)}</p>
            <h1 className="font-serif text-3xl font-medium text-foreground sm:text-4xl">{project.title}</h1>
            <p className="text-sm text-muted-foreground">
              {home.totalWords.toLocaleString()} words · {home.chapters.length}{" "}
              {(home.chapters.length === 1 ? singular : chaptersLabel).toLowerCase()}
              {home.lastEdited ? ` · edited ${relativeTime(home.lastEdited.updatedAt)}` : ""}
            </p>
          </div>

          {target > 0 ? <TargetBar words={home.totalWords} target={target} /> : null}

          <div className="flex flex-wrap items-center gap-2">
            {home.lastEdited ? (
              <Button size="lg" nativeButton={false} render={<GuardedLink href={`${base}/chapters/${home.lastEdited.id}`} />}>
                Continue “{home.lastEdited.title || `Untitled ${singular.toLowerCase()}`}”
                <ArrowRightIcon />
              </Button>
            ) : (
              <Button size="lg" nativeButton={false} render={<GuardedLink href={`${base}/chapters/new`} />}>
                Start your first {singular.toLowerCase()}
                <ArrowRightIcon />
              </Button>
            )}
            {home.lastEdited ? (
              <Button size="lg" variant="outline" nativeButton={false} render={<GuardedLink href={`${base}/chapters/new`} />}>
                <PlusIcon />
                New {singular.toLowerCase()}
              </Button>
            ) : null}
            {goal && goal.goal > 0 ? (
              <span className="ml-auto inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                Today {goal.today.toLocaleString()} / {goal.goal.toLocaleString()}
                {goal.streak > 1 ? (
                  <>
                    <FireIcon className="size-3.5 text-orange-500" weight="fill" />
                    {goal.streak} days
                  </>
                ) : null}
              </span>
            ) : null}
          </div>
        </motion.header>

        {showChecklist ? (
          <motion.div variants={item}>
            <Checklist steps={steps} onDismiss={() => markOnboarding(project.id, { dismissed: true })} />
          </motion.div>
        ) : null}

        {recent.length > 0 ? (
          <motion.section variants={item} aria-labelledby="recent-heading" className="flex flex-col gap-2">
            <SectionHeading id="recent-heading" href={`${base}/chapters`} linkLabel={`All ${chaptersLabel.toLowerCase()}`}>
              Recently edited
            </SectionHeading>
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
              {recent.map((c) => (
                <RecentRow key={c.id} chapter={c} href={`${base}/chapters/${c.id}`} singular={singular} />
              ))}
            </ul>
          </motion.section>
        ) : null}

        <motion.section variants={item} aria-labelledby="sections-heading" className="flex flex-col gap-2">
          <SectionHeading id="sections-heading">Your book</SectionHeading>
          <motion.ul variants={list} className="grid gap-3 sm:grid-cols-2">
            {project.sections.map((id) => {
              const { icon: Icon } = SECTION_DEFS[id]
              const count = home.counts[id]
              return (
                <motion.li key={id} variants={item}>
                  <GuardedLink
                    href={`${base}/${id}`}
                    className="group flex h-full items-start gap-3 rounded-xl border border-border bg-card p-4 transition-[border-color,box-shadow,translate] duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md hover:shadow-foreground/5 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="size-4.5" weight="duotone" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex items-center gap-2 font-medium text-foreground">
                        {sectionLabel(id, project.type)}
                        {count ? <span className="text-xs font-normal text-muted-foreground tabular-nums">{count}</span> : null}
                        <ArrowRightIcon className="ml-auto size-3.5 -translate-x-1 text-muted-foreground opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" />
                      </span>
                      <span className="text-sm text-muted-foreground">{SECTION_HINT[id]}</span>
                    </span>
                  </GuardedLink>
                </motion.li>
              )
            })}
          </motion.ul>
        </motion.section>
      </motion.div>
    </PageShell>
  )
}

function SectionHeading({
  id,
  href,
  linkLabel,
  children,
}: {
  id: string
  href?: string
  linkLabel?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex items-baseline justify-between">
      <h2 id={id} className="font-heading text-sm font-semibold text-foreground">
        {children}
      </h2>
      {href ? (
        <GuardedLink href={href} className="text-xs text-muted-foreground hover:text-foreground">
          {linkLabel}
        </GuardedLink>
      ) : null}
    </div>
  )
}

function RecentRow({ chapter, href, singular }: { chapter: HomeChapter; href: string; singular: string }) {
  return (
    <li>
      <GuardedLink
        href={href}
        className="group flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
      >
        <span className="truncate font-medium text-foreground">{chapter.title || `Untitled ${singular.toLowerCase()}`}</span>
        <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">
          {chapter.wordCount.toLocaleString()} words · {relativeTime(chapter.updatedAt)}
        </span>
        <ArrowRightIcon className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5" />
      </GuardedLink>
    </li>
  )
}

function TargetBar({ words, target }: { words: number; target: number }) {
  const share = Math.min(1, words / target)
  return (
    <div className="flex max-w-md flex-col gap-1.5">
      <div
        className="h-1.5 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={target}
        aria-valuenow={Math.min(words, target)}
        aria-label="Progress to word target"
      >
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${share * 100}%` }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        {Math.round(share * 100)}% of {target.toLocaleString()} words
      </p>
    </div>
  )
}

function Checklist({ steps, onDismiss }: { steps: ChecklistStep[]; onDismiss: () => void }) {
  const done = steps.filter((s) => s.done).length
  const next = steps.find((s) => !s.done)

  return (
    <section aria-labelledby="checklist-heading" className="rounded-xl border border-primary/25 bg-primary/[0.04] p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="checklist-heading" className="font-heading text-base font-semibold text-foreground">
            Get set up
          </h2>
          <p className="text-sm text-muted-foreground">
            {done} of {steps.length} done. Each step ticks itself off as you work.
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          aria-label="Hide the setup checklist"
          title="Hide"
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <div className="mb-4 h-1 overflow-hidden rounded-full bg-primary/15">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={false}
          animate={{ width: `${(done / steps.length) * 100}%` }}
          transition={{ duration: 0.5, ease: EASE }}
        />
      </div>

      <ol className="flex flex-col gap-1">
        {steps.map((step) => {
          const isNext = step === next
          return (
            <li key={step.id}>
              <GuardedLink
                href={step.href}
                aria-current={isNext ? "step" : undefined}
                className={cn(
                  "group flex items-start gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-background/70 focus-visible:bg-background/70 focus-visible:outline-none",
                  isNext && "bg-background/70"
                )}
              >
                <StepMark done={step.done} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={cn("text-sm font-medium", step.done ? "text-muted-foreground line-through decoration-muted-foreground/40" : "text-foreground")}>
                    {step.title}
                  </span>
                  {!step.done ? <span className="text-xs text-muted-foreground">{step.hint}</span> : null}
                </span>
                {!step.done ? (
                  <ArrowRightIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5" />
                ) : null}
              </GuardedLink>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/** A ring that fills and draws a tick when its step is done. */
function StepMark({ done }: { done: boolean }) {
  return (
    <span
      className={cn(
        "mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full border transition-colors duration-300",
        done ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/40 bg-background"
      )}
      aria-label={done ? "Done" : "To do"}
      role="img"
    >
      {done ? (
        <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 500, damping: 28 }}>
          <CheckIcon className="size-3" weight="bold" />
        </motion.span>
      ) : null}
    </span>
  )
}
