"use client"

import Link from "next/link"
import { BookOpenIcon, ListChecksIcon, PlusIcon, PrinterIcon, TrashIcon } from "@phosphor-icons/react/dist/ssr"
import { motion } from "motion/react"
import { BrandMark } from "@/components/brand-mark"
import { Button } from "@/components/ui/button"
import { APP_NAME } from "@/lib/brand"
import { AppMenu } from "@/components/app-menu"
import { Greeting } from "@/components/dashboard/greeting"
import { HeroCard } from "@/components/dashboard/hero-card"
import { OtherWritings } from "@/components/dashboard/other-writings"
import { useDashboardData, useTrashCount } from "@/lib/store/hooks"
import { BackupReminder } from "@/components/backup/backup-reminder"
import { ImportButton } from "@/components/backup/import-button"

export function DashboardView() {
  const data = useDashboardData()
  const trashCount = useTrashCount()
  const hero = data?.hero ?? null
  const others = data?.others ?? []

  return (
    <div className="dashboard-glow flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <Link href="/dashboard" className="flex items-center gap-2 text-foreground">
          <BrandMark size={18} />
          <span className="font-heading text-sm font-semibold">{APP_NAME}</span>
        </Link>
        <div className="flex items-center gap-3">
          {trashCount ? (
            <Button
              size="sm"
              variant="ghost"
              render={<Link href="/dashboard/trash" />}
              nativeButton={false}
            >
              <TrashIcon />
              Trash ({trashCount})
            </Button>
          ) : null}
          <Button
            size="sm"
            variant="ghost"
            render={<Link href="/projects/new" />}
            nativeButton={false}
          >
            <PlusIcon />
            New
          </Button>
          <AppMenu />
        </div>
      </header>

      <main className="flex flex-1 flex-col px-6 pb-24 sm:px-10">
        <div className="mx-auto w-full max-w-2xl">
          <Greeting />
          <BackupReminder />

          {data === undefined ? null : hero ? (
            <>
              <HeroCard hero={hero} />
              <OtherWritings others={others} />
            </>
          ) : (
            <div className="flex flex-col items-center gap-4 py-12 text-center">
              <p className="text-muted-foreground">Nothing here yet. What do you want to write?</p>
              <Button size="lg" render={<Link href="/projects/new" />} nativeButton={false}>
                <PlusIcon />
                Start writing
              </Button>
              <ImportButton label="Or import a project file" variant="ghost" />
              <FirstRunSteps />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

const FIRST_RUN_STEPS = [
  { icon: BookOpenIcon, title: "Create a book", text: "Pick novel, poetry, script or your own shape." },
  { icon: ListChecksIcon, title: "Write and track", text: "Chapters, characters and places, linked with @." },
  { icon: PrinterIcon, title: "Check and export", text: "Catch plot holes, then export print-ready files." },
]

/** How the app works, in three steps, for someone who hasn't made a book yet. */
function FirstRunSteps() {
  return (
    <motion.ol
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.2 } } }}
      className="mt-10 grid w-full gap-3 text-left sm:grid-cols-3"
      aria-label="How it works"
    >
      {FIRST_RUN_STEPS.map((step, i) => (
        <motion.li
          key={step.title}
          variants={{
            hidden: { opacity: 0, y: 8 },
            show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
          }}
          className="glass-card flex flex-col gap-1.5 rounded-xl border border-border p-4"
        >
          <span className="flex items-center gap-2 text-xs font-medium text-primary">
            <step.icon className="size-4" weight="duotone" />
            Step {i + 1}
          </span>
          <span className="font-medium text-foreground">{step.title}</span>
          <span className="text-sm text-muted-foreground">{step.text}</span>
        </motion.li>
      ))}
    </motion.ol>
  )
}
