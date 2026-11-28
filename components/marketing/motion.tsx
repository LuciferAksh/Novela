"use client"

import { useRef } from "react"
import { motion, useScroll, useSpring, useTransform, type MotionValue, type Variants } from "motion/react"
import { BookOpenTextIcon, ListChecksIcon, PrinterIcon, UsersThreeIcon, type Icon } from "@phosphor-icons/react"

/**
 * Small, calm motion for the public pages. Everything runs once, eases out,
 * and stays under half a second. `MotionConfig reducedMotion="user"` (in
 * Providers) drops the movement and keeps only the fades.
 */

const EASE = [0.22, 1, 0.36, 1] as const

const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
}

/** Fades a block up into place the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      variants={{ hidden: rise.hidden, show: { ...rise.show, transition: { duration: 0.5, ease: EASE, delay } } }}
    >
      {children}
    </motion.div>
  )
}

/** A grid whose children (`StaggerItem`) arrive one after another. */
export function Stagger({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={{ show: { transition: { staggerChildren: 0.07 } } }}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={rise}>
      {children}
    </motion.div>
  )
}

/** Words with a hand-drawn ink stroke that writes itself underneath. */
export function InkUnderline({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      {children}
      <svg
        aria-hidden
        viewBox="0 0 300 20"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-2 left-0 h-[0.4em] w-full overflow-visible text-primary"
      >
        <motion.path
          d="M3 14 C 60 6, 120 4, 180 8 S 270 12, 297 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ pathLength: { duration: 0.9, ease: [0.65, 0, 0.35, 1], delay: 0.35 }, opacity: { duration: 0.1, delay: 0.35 } }}
        />
      </svg>
    </span>
  )
}

type WorkflowStep = { icon: Icon; title: string; text: string }

// Lives here, not in the page: icon components can't be passed from a server page to a client one.
const WORKFLOW: WorkflowStep[] = [
  { icon: BookOpenTextIcon, title: "Write", text: "Draft chapters in a calm editor, with focus mode and version history." },
  { icon: UsersThreeIcon, title: "Track", text: "Keep characters, places and plot threads, linked from your text with @." },
  { icon: ListChecksIcon, title: "Check", text: "Story Check and style checks catch slips before your readers do." },
  { icon: PrinterIcon, title: "Print", text: "Export a print-ready PDF and cover for KDP, or EPUB and Word." },
]

/**
 * The workflow, left to right. A line fills as you scroll through, and each
 * step lights up as the line reaches it, so the order reads at a glance.
 */
export function Workflow({ steps = WORKFLOW }: { steps?: WorkflowStep[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] })
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 })

  return (
    <ol ref={ref} className="relative grid gap-8 lg:grid-cols-4 lg:gap-6">
      {/* The rail: vertical on small screens, horizontal on large ones. */}
      <span aria-hidden className="absolute top-2 bottom-2 left-[15px] w-px bg-border lg:top-[15px] lg:right-[12.5%] lg:bottom-auto lg:left-[12.5%] lg:h-px lg:w-auto" />
      <motion.span
        aria-hidden
        style={{ scaleY: progress }}
        className="absolute top-2 bottom-2 left-[15px] w-px origin-top bg-primary lg:hidden"
      />
      <motion.span
        aria-hidden
        style={{ scaleX: progress }}
        className="absolute top-[15px] right-[12.5%] left-[12.5%] hidden h-px origin-left bg-primary lg:block"
      />
      {steps.map((step, i) => (
        <WorkflowItem key={step.title} step={step} index={i} count={steps.length} progress={progress} />
      ))}
    </ol>
  )
}

function WorkflowItem({
  step,
  index,
  count,
  progress,
}: {
  step: WorkflowStep
  index: number
  count: number
  progress: MotionValue<number>
}) {
  const at = count > 1 ? index / (count - 1) : 0
  const lit = useTransform(progress, [Math.max(0, at - 0.08), at + 0.001], [0, 1])
  const scale = useTransform(lit, [0, 1], [0.85, 1])

  return (
    <li className="relative flex gap-4 lg:flex-col lg:items-center lg:text-center">
      <span className="relative flex size-[31px] shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground">
        <step.icon className="size-4" weight="duotone" />
        <motion.span
          aria-hidden
          style={{ opacity: lit, scale }}
          className="absolute inset-0 flex items-center justify-center rounded-full bg-primary text-primary-foreground"
        >
          <step.icon className="size-4" weight="fill" />
        </motion.span>
      </span>
      <div className="flex flex-col gap-1 lg:max-w-56">
        <p className="text-xs font-medium text-primary">Step {index + 1}</p>
        <h3 className="font-heading font-semibold text-foreground">{step.title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{step.text}</p>
      </div>
    </li>
  )
}
