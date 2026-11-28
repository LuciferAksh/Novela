"use client"

import dynamic from "next/dynamic"
import { Component, useEffect, useState, type ReactNode } from "react"
import { cn } from "cn"

// three.js is ~200 KB: its own chunk, fetched only when the pen will show.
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
 * The interactive fountain pen over the hero demo. Loads after the page is
 * idle so it never competes with the first paint, then fades in.
 */
export function HeroPen({ className }: { className?: string }) {
  const [mount, setMount] = useState<{ reduced: boolean } | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!canShowPen()) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const start = () => setMount({ reduced })
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(start, { timeout: 2000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = setTimeout(start, 800)
    return () => clearTimeout(id)
  }, [])

  if (!mount) return null

  return (
    <div
      aria-hidden
      className={cn(
        "transition-[opacity,translate] duration-700 ease-out [filter:drop-shadow(0_24px_28px_rgb(40_25_15/0.22))]",
        ready ? "translate-y-0 opacity-100" : "-translate-y-3 opacity-0",
        className
      )}
    >
      <Quiet>
        <PenScene reduced={mount.reduced} onReady={() => setReady(true)} />
      </Quiet>
    </div>
  )
}
