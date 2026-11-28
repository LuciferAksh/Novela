"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber"
import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

/**
 * The landing page's fountain pen, modelled in code (no model file to
 * download or license): lathed profiles for the barrel, grip, posted cap and
 * nib, with lacquer, resin and brass materials lit by three's procedural
 * room environment.
 *
 * It floats and makes small writing strokes, leans toward the cursor, rises
 * and rolls as the page scrolls, and can be dragged to spin. A click twirls it. With
 * reduced motion it holds still and only moves when dragged.
 */

type Profile = [radius: number, y: number][]

const v2 = (p: Profile) => p.map(([r, y]) => new THREE.Vector2(r, y))

// Nib outline, tip to shoulder. Also used to place the slit and breather hole on its surface.
const NIB: Profile = [
  [0.008, -2.3],
  [0.06, -2.18],
  [0.13, -2.0],
  [0.17, -1.85],
  [0.186, -1.76],
]
const NIB_SQUASH = 0.7 // fountain nibs are flatter than a cone

function nibRadius(y: number): number {
  for (let i = 1; i < NIB.length; i++) {
    const [r0, y0] = NIB[i - 1]
    const [r1, y1] = NIB[i]
    if (y <= y1) return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0)
  }
  return NIB[NIB.length - 1][0]
}

function usePenParts() {
  const parts = useMemo(() => {
    const lathe = (p: Profile, phiStart = 0, phiLength = Math.PI * 2) =>
      new THREE.LatheGeometry(v2(p), 72, phiStart, phiLength)

    const slitPath = new THREE.CatmullRomCurve3(
      [-2.29, -2.2, -2.1, -2.0].map((y) => new THREE.Vector3(0, y, (nibRadius(y) + 0.004) * NIB_SQUASH))
    )

    return {
      geometry: {
        nib: lathe(NIB, -Math.PI * 0.42, Math.PI * 0.84),
        feed: lathe([
          [0, -2.2],
          [0.08, -2.06],
          [0.14, -1.88],
          [0.16, -1.75],
          [0, -1.75],
        ]),
        slit: new THREE.TubeGeometry(slitPath, 16, 0.006, 6),
        breather: new THREE.SphereGeometry(0.024, 16, 12),
        grip: lathe([
          [0, -1.76],
          [0.19, -1.76],
          [0.2, -1.6],
          [0.207, -1.4],
          [0.226, -1.2],
          [0.236, -1.15],
          [0, -1.15],
        ]),
        trim: lathe([
          [0, -1.16],
          [0.24, -1.16],
          [0.256, -1.125],
          [0.256, -1.095],
          [0.24, -1.07],
          [0, -1.07],
        ]),
        barrel: lathe([
          [0, -1.08],
          [0.25, -1.08],
          [0.262, -0.8],
          [0.27, 0],
          [0.265, 0.6],
          [0, 0.6],
        ]),
        cap: lathe([
          [0, 0.55],
          [0.285, 0.55],
          [0.296, 0.7],
          [0.3, 1.6],
          [0.29, 2.05],
          [0.262, 2.22],
          [0.18, 2.3],
          [0, 2.32],
        ]),
        band: lathe([
          [0, 0.6],
          [0.302, 0.6],
          [0.308, 0.63],
          [0.308, 0.75],
          [0.302, 0.78],
          [0, 0.78],
        ]),
        finial: lathe([
          [0, 2.27],
          [0.125, 2.27],
          [0.135, 2.3],
          [0.105, 2.335],
          [0, 2.345],
        ]),
        clip: new THREE.BoxGeometry(0.085, 1.13, 0.045),
        clipFoot: new THREE.SphereGeometry(0.052, 16, 12),
        clipNeck: new THREE.BoxGeometry(0.085, 0.09, 0.07),
      },
      material: {
        lacquer: new THREE.MeshPhysicalMaterial({
          color: "#8a4630",
          roughness: 0.3,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
        }),
        resin: new THREE.MeshPhysicalMaterial({ color: "#141212", roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.15 }),
        brass: new THREE.MeshStandardMaterial({ color: "#d8b06c", metalness: 1, roughness: 0.26 }),
        nib: new THREE.MeshStandardMaterial({ color: "#e2c07f", metalness: 1, roughness: 0.18, side: THREE.DoubleSide }),
        ink: new THREE.MeshBasicMaterial({ color: "#1a1512" }),
      },
    }
  }, [])

  useEffect(
    () => () => {
      Object.values(parts.geometry).forEach((g) => g.dispose())
      Object.values(parts.material).forEach((m) => m.dispose())
    },
    [parts]
  )
  return parts
}

function Pen() {
  const { geometry: g, material: m } = usePenParts()
  const nibY = -1.98
  return (
    <group>
      <mesh geometry={g.nib} material={m.nib} scale={[1.15, 1, NIB_SQUASH]} />
      <mesh geometry={g.slit} material={m.ink} />
      <mesh
        geometry={g.breather}
        material={m.ink}
        position={[0, nibY, (nibRadius(nibY) - 0.004) * NIB_SQUASH]}
        scale={[1, 1.2, 0.4]}
      />
      <mesh geometry={g.feed} material={m.resin} scale={[1, 1, 0.75]} position={[0, 0, -0.025]} />
      <mesh geometry={g.grip} material={m.resin} />
      <mesh geometry={g.trim} material={m.brass} />
      <mesh geometry={g.barrel} material={m.lacquer} />
      <mesh geometry={g.cap} material={m.lacquer} />
      <mesh geometry={g.band} material={m.brass} />
      <mesh geometry={g.finial} material={m.brass} />
      <group rotation={[0.025, 0, 0]}>
        <mesh geometry={g.clip} material={m.brass} position={[0, 1.585, 0.338]} />
        <mesh geometry={g.clipFoot} material={m.brass} position={[0, 1.03, 0.335]} scale={[1, 0.8, 0.8]} />
        <mesh geometry={g.clipNeck} material={m.brass} position={[0, 2.12, 0.305]} />
      </group>
    </group>
  )
}

// Three's renderer and scene are mutable objects by design; these keep the
// writes out of component bodies for the React compiler's lint.
function setCursor(el: HTMLElement, cursor: string) {
  el.style.cursor = cursor
}
function setEnvironment(scene: THREE.Scene, env: THREE.Texture | null) {
  scene.environment = env
}

function Environment() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const env = pmrem.fromScene(room, 0.04).texture
    setEnvironment(scene, env)
    return () => {
      setEnvironment(scene, null)
      env.dispose()
      room.dispose?.()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}

// Lying almost flat above the demo card, nib down-left toward the chapter
// text, angled a little toward the viewer for depth.
const REST = { tiltZ: -1.3, tiltX: 0.12, tiltY: 0.35, spin: -0.5 }

function PenRig({ reduced }: { reduced: boolean }) {
  const float = useRef<THREE.Group>(null)
  const tilt = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const drag = useRef({ active: false, moved: 0, lastX: 0, lastY: 0, offsetX: 0, velocity: 0 })
  const gl = useThree((s) => s.gl)

  useEffect(() => {
    const el = gl.domElement
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
      const d = drag.current
      if (!d.active) return
      const dx = e.clientX - d.lastX
      const dy = e.clientY - d.lastY
      d.lastX = e.clientX
      d.lastY = e.clientY
      d.moved += Math.abs(dx) + Math.abs(dy)
      d.velocity = dx * 0.012
      d.offsetX = THREE.MathUtils.clamp(d.offsetX + dy * 0.006, -0.6, 0.6)
      if (spin.current) spin.current.rotation.y += d.velocity
    }
    const onUp = () => {
      const d = drag.current
      if (!d.active) return
      d.active = false
      setCursor(el, "")
      // A click without a drag twirls the pen.
      if (d.moved < 4) d.velocity = 0.32
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)
    return () => {
      window.removeEventListener("pointermove", onMove)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
    }
  }, [gl])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 30)
    const t = state.clock.elapsedTime
    const d = drag.current
    const auto = reduced ? 0 : 1
    const scroll = auto * THREE.MathUtils.clamp(window.scrollY / 700, 0, 1)

    if (float.current) {
      // A slow bob, plus tiny looping strokes, as if writing in the air.
      float.current.position.x = auto * Math.sin(t * 2.1) * 0.035
      float.current.position.y = auto * (Math.sin(t * 0.9) * 0.08 + Math.sin(t * 4.2) * 0.016) + scroll * 0.35
    }

    if (tilt.current) {
      const p = auto ? pointer.current : { x: 0, y: 0 }
      tilt.current.rotation.z = THREE.MathUtils.damp(tilt.current.rotation.z, REST.tiltZ - p.x * 0.08, 4, dt)
      tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, REST.tiltX + p.y * 0.15 + scroll * 0.6 + d.offsetX, 4, dt)
      tilt.current.rotation.y = THREE.MathUtils.damp(tilt.current.rotation.y, REST.tiltY + p.x * 0.25, 4, dt)
    }

    if (spin.current && !d.active) {
      spin.current.rotation.y += d.velocity
      d.velocity *= Math.pow(0.04, dt) // coasts to a stop in about a second
      if (Math.abs(d.velocity) < 0.0005) d.velocity = 0
      if (!d.velocity) d.offsetX = THREE.MathUtils.damp(d.offsetX, 0, 3, dt)
    }
  })

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const d = drag.current
    d.active = true
    d.moved = 0
    d.velocity = 0
    d.lastX = e.nativeEvent.clientX
    d.lastY = e.nativeEvent.clientY
    setCursor(gl.domElement, "grabbing")
  }

  return (
    <group ref={float}>
      <group ref={tilt} rotation={[REST.tiltX, REST.tiltY, REST.tiltZ]}>
        <group
          ref={spin}
          rotation={[0, REST.spin, 0]}
          onPointerDown={onDown}
          onPointerOver={() => {
            if (!drag.current.active) setCursor(gl.domElement, "grab")
          }}
          onPointerOut={() => {
            if (!drag.current.active) setCursor(gl.domElement, "")
          }}
        >
          <Pen />
        </group>
      </group>
    </group>
  )
}

export default function PenScene({ reduced, onReady }: { reduced: boolean; onReady: () => void }) {
  const wrapper = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)

  // Stop rendering while the hero is off screen.
  useEffect(() => {
    const el = wrapper.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={wrapper} className="size-full">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ fov: 30, position: [0, 0, 6] }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        onCreated={() => requestAnimationFrame(onReady)}
      >
        <Environment />
        <directionalLight position={[3, 5, 4]} intensity={1.6} />
        <directionalLight position={[-4, -2, 2]} intensity={0.35} />
        <PenRig reduced={reduced} />
      </Canvas>
    </div>
  )
}
