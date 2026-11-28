"use client"

import dynamic from "next/dynamic"
import { Component, useEffect, useRef, useState, type ReactNode } from "react"
import { cn } from "cn"

// three.js is ~240 KB gzipped: its own chunk, fetched only when the pen will show.
const PenScene = dynamic(() => import("./pen-scene"), { ssr: false })

/** Large screens with a mouse or trackpad, and a working WebGL. */
function canShowPen(): boolean {
  if (!window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches) return false
  try {
    const c = document.createElement("canvas")
    return !!(c.getContext("webgl2") || c.getContext("webgl"))
  } catch {
    return false
  }
}

/** If WebGL fails mid-way, the pen just isn't there. It's decoration. */
class Quiet extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/**
 * The interactive fountain pen, on its own stage above the closing call to
 * action. Nothing loads until the visitor scrolls near it; on small or touch
 * screens the stage collapses and the section reads as plain text.
 */
export function PenShowcase({ className }: { className?: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const [supported, setSupported] = useState(false)
  const [mount, setMount] = useState<{ reduced: boolean } | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const el = stage.current
    if (!el || !canShowPen()) return
    setSupported(true)
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        setMount({ reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches })
      },
      { rootMargin: "600px 0px" }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={stage} aria-hidden className={cn("relative", supported ? "h-[300px]" : "h-0", className)}>
      {mount ? (
        <div className={cn("absolute inset-0 transition-opacity duration-1000 ease-out", ready ? "opacity-100" : "opacity-0")}>
          {/* A soft shadow on the "desk", so the pen sits in the page instead of floating over it. */}
          <div className="absolute bottom-6 left-1/2 h-8 w-[55%] -translate-x-1/2 rounded-[50%] bg-foreground/15 blur-xl dark:bg-black/50" />
          <Quiet>
            <PenScene reduced={mount.reduced} onReady={() => setReady(true)} />
          </Quiet>
        </div>
      ) : null}
    </div>
  )
}
