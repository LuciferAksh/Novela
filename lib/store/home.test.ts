import { beforeEach, describe, expect, it } from "vitest"
import { db } from "./db"
import * as P from "./projects"
import * as C from "./chapters"
import { buildChecklist, getProjectHome, markOnboarding } from "./home"
import { getDefaultSections } from "@/lib/project-config"

const doc = (...content: unknown[]) => ({ type: "doc", content: [{ type: "paragraph", content }] })
const text = (t: string) => ({ type: "text", text: t })

beforeEach(async () => {
  await Promise.all([db().projects.clear(), db().chapters.clear(), db().versions.clear(), db().meta.clear()])
})

describe("getProjectHome", () => {
  it("finds the last edited chapter, word total and mentions", async () => {
    const pid = await P.createProject({ title: "Home", type: "novel" })
    const a = await C.createChapter(pid, { content: doc(text("one two")) }, "Chapter")
    const b = await C.createChapter(pid, { content: doc(text("three")) }, "Chapter")
    if (!a.ok || !b.ok) throw new Error("create failed")

    let home = await getProjectHome(pid)
    expect(home.totalWords).toBe(3)
    expect(home.hasMention).toBe(false)

    await C.saveChapter(pid, a.id, {
      content: doc(text("Hi "), { type: "mention", attrs: { id: "x", entityType: "character", label: "Mara" } }),
    })
    home = await getProjectHome(pid)
    expect(home.lastEdited?.id).toBe(a.id)
    expect(home.hasMention).toBe(true)
  })

  it("merges onboarding flags instead of replacing them", async () => {
    await markOnboarding("p1", { storyCheckOpened: true })
    await markOnboarding("p1", { dismissed: true })
    const home = await getProjectHome("p1")
    expect(home.flags).toEqual({ storyCheckOpened: true, dismissed: true })
  })
})

describe("buildChecklist", () => {
  const empty = { chapters: [], lastEdited: null, totalWords: 0, counts: {}, hasMention: false, flags: {} }

  it("gives a novel the story-bible steps", () => {
    const steps = buildChecklist({ id: "n", type: "novel", sections: getDefaultSections("novel") }, empty)
    expect(steps.map((s) => s.id)).toEqual(["write", "character", "mention", "story-check"])
    expect(steps[0].href).toBe("/projects/n/chapters/new")
    expect(steps.every((s) => !s.done)).toBe(true)
  })

  it("gives poetry only steps it can do, ticked by real data", () => {
    const steps = buildChecklist(
      { id: "p", type: "poetry", sections: getDefaultSections("poetry") },
      { ...empty, totalWords: 12, flags: { exported: true } }
    )
    expect(steps.map((s) => [s.id, s.done])).toEqual([
      ["write", true],
      ["export", true],
    ])
    expect(steps[0].title).toBe("Write your first poem")
  })
})
