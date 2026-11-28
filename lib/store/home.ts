import { db } from "./db"
import { listChapterRecords, byChapterOrder } from "./chapters"
import { listCharacterRecords, listPlotThreadRecords, listWorldEntryRecords } from "./bible"
import { listNoteRecords, listResearchRecords } from "./notes"
import { extractMentionRefs } from "./mentions"
import { sectionLabelSingular, type ProjectType, type SectionId } from "@/lib/project-config"

/**
 * Small per-book UI flags for the first-run checklist on the project home.
 * Kept in `meta`, not on the project, so they never bump `updatedAt` and
 * aren't part of backups: they describe this browser's onboarding, not the book.
 */
export type OnboardingFlags = {
  dismissed?: boolean
  storyCheckOpened?: boolean
  exported?: boolean
}

const flagsKey = (projectId: string) => `onboarding:${projectId}`

export async function getOnboardingFlags(projectId: string): Promise<OnboardingFlags> {
  const row = await db().meta.get(flagsKey(projectId))
  return (row?.value as OnboardingFlags | undefined) ?? {}
}

export async function markOnboarding(projectId: string, patch: OnboardingFlags): Promise<void> {
  await db().transaction("rw", db().meta, async () => {
    const current = await getOnboardingFlags(projectId)
    if (Object.entries(patch).every(([k, v]) => current[k as keyof OnboardingFlags] === v)) return
    await db().meta.put({ key: flagsKey(projectId), value: { ...current, ...patch } })
  })
}

export type HomeChapter = { id: string; title: string; order: number; wordCount: number; updatedAt: string }

export type ProjectHomeData = {
  chapters: HomeChapter[]
  /** Most recently edited chapter, the "Continue writing" target. */
  lastEdited: HomeChapter | null
  totalWords: number
  counts: Partial<Record<SectionId, number>>
  hasMention: boolean
  flags: OnboardingFlags
}

export async function getProjectHome(projectId: string): Promise<ProjectHomeData> {
  const [chapterRecords, characters, world, plot, notes, research, flags] = await Promise.all([
    listChapterRecords(projectId),
    listCharacterRecords(projectId),
    listWorldEntryRecords(projectId),
    listPlotThreadRecords(projectId),
    listNoteRecords(projectId),
    listResearchRecords(projectId),
    getOnboardingFlags(projectId),
  ])

  const sorted = [...chapterRecords].sort(byChapterOrder)
  const chapters = sorted.map((c) => ({
    id: c.id,
    title: c.title,
    order: c.order,
    wordCount: c.wordCount,
    updatedAt: c.updatedAt,
  }))
  const lastEdited = chapters.reduce<HomeChapter | null>(
    (best, c) => (!best || c.updatedAt > best.updatedAt ? c : best),
    null
  )

  return {
    chapters,
    lastEdited,
    totalWords: chapters.reduce((n, c) => n + c.wordCount, 0),
    counts: {
      chapters: chapters.length,
      characters: characters.length,
      world: world.length,
      plot: plot.length,
      notes: notes.length,
      research: research.length,
    },
    hasMention: sorted.some((c) => extractMentionRefs(c.content).length > 0),
    flags,
  }
}

export type ChecklistStep = {
  id: "write" | "character" | "mention" | "story-check" | "export"
  title: string
  hint: string
  href: string
  done: boolean
}

/**
 * The first-run checklist: at most four steps, each ticked off by real work
 * in the book (not by visiting a page), and only steps the book's sections allow.
 */
export function buildChecklist(
  project: { id: string; type: ProjectType; sections: SectionId[] },
  data: Pick<ProjectHomeData, "chapters" | "lastEdited" | "totalWords" | "counts" | "hasMention" | "flags">
): ChecklistStep[] {
  const base = `/projects/${project.id}`
  const singular = sectionLabelSingular("chapters", project.type).toLowerCase()
  const writeHref = data.lastEdited ? `${base}/chapters/${data.lastEdited.id}` : `${base}/chapters/new`
  const hasBible = project.sections.some((s) => s === "characters" || s === "world" || s === "plot")
  const hasCharacters = project.sections.includes("characters")

  const steps: ChecklistStep[] = [
    {
      id: "write",
      title: `Write your first ${singular}`,
      hint: "Everything saves on this device as you type.",
      href: writeHref,
      done: data.totalWords > 0,
    },
  ]

  if (hasCharacters) {
    steps.push({
      id: "character",
      title: "Add a character",
      hint: "Give them a status, age or eye colour, and Story Check keeps them consistent.",
      href: `${base}/characters/new`,
      done: (data.counts.characters ?? 0) > 0,
    })
  }

  if (hasBible) {
    steps.push({
      id: "mention",
      title: `Type @ in a ${singular} to link your story bible`,
      hint: "Linked names show every chapter they appear in.",
      href: writeHref,
      done: data.hasMention,
    })
    steps.push({
      id: "story-check",
      title: "Run Story Check",
      hint: `Open it from the toolbar of any ${singular} to catch continuity slips.`,
      href: writeHref,
      done: !!data.flags.storyCheckOpened,
    })
  } else if (project.sections.includes("export")) {
    steps.push({
      id: "export",
      title: "Export a draft",
      hint: "Get a PDF, EPUB or Word file, whenever you're ready.",
      href: `${base}/export`,
      done: !!data.flags.exported,
    })
  }

  return steps.slice(0, 4)
}
