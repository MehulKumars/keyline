'use client'

import type { VariantProps } from 'class-variance-authority'
import { type ComponentProps, useEffect, useRef } from 'react'
import { cn } from '@/lib/cn'
import { random, surface } from '@/lib/surface'

export interface HalftoneProps extends Omit<ComponentProps<'div'>, 'color'>, VariantProps<typeof surface> {
  /** Pixels between two dots. */
  dot?: number
  /** Where the tone lies. Another number is another picture. */
  seed?: number
  /** The largest dot, as a share of the room it has. At 1 the dots touch. */
  most?: number
}

/**
 * A printed tone made of dots, coarse enough to see them. It stands still and swells a little under the
 * pointer, like paper that takes more ink where it is pressed. Drawn once, then only while the pointer moves.
 */
export function Halftone({
  dot = 13,
  seed = 4,
  most = 0.92,
  tone,
  calm,
  className,
  ...props
}: HalftoneProps) {
  const sheet = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = sheet.current
    const parent = canvas?.parentElement?.parentElement
    const pen = canvas?.getContext('2d')
    if (!canvas || !parent || !pen) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches

    // A few soft patches of light and shade, always the same ones for the same seed.
    const next = random(seed)
    const patches = Array.from({ length: 5 }, () => ({
      x: next(),
      y: next(),
      r: 0.28 + next() * 0.4,
      strong: next() - 0.3,
    }))

    let [wide, high, frame] = [0, 0, 0]
    let dots: { x: number; y: number; r: number }[] = []
    const press = { x: 0, y: 0, now: 0, goal: 0 }

    const paint = () => {
      frame = 0
      press.now += (press.goal - press.now) * 0.14
      if (Math.abs(press.goal - press.now) < 0.01) press.now = press.goal
      pen.clearRect(0, 0, wide, high)
      pen.beginPath()
      const reach = 150
      for (const d of dots) {
        let r = d.r
        if (press.now > 0) {
          const far = Math.hypot(d.x - press.x, d.y - press.y) / reach
          if (far < 1) r += (((Math.cos(far * Math.PI) + 1) / 2) * press.now * dot * most) / 2.6
        }
        r = Math.min(r, (dot * most) / 2)
        if (r < 0.35) continue
        pen.moveTo(d.x + r, d.y)
        pen.arc(d.x, d.y, r, 0, Math.PI * 2)
      }
      pen.fill()
      if (press.now !== press.goal) frame = requestAnimationFrame(paint)
    }
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const setup = () => {
      ;[wide, high] = [canvas.offsetWidth, canvas.offsetHeight]
      if (!wide || !high) return
      const sharp = Math.min(2, devicePixelRatio || 1)
      canvas.width = Math.round(wide * sharp)
      canvas.height = Math.round(high * sharp)
      pen.setTransform(sharp, 0, 0, sharp, 0, 0)
      pen.fillStyle = getComputedStyle(canvas).color
      // The rows stand at 45 degrees, as in print, where the eye notices them least.
      const half = dot / Math.SQRT2
      const side = Math.max(wide, high)
      const tones: number[] = []
      dots = []
      for (let row = 0; row * half <= high + half; row++)
        for (let col = row % 2; col * half <= wide + half; col += 2) {
          const [x, y] = [col * half, row * half]
          let ink = 0
          for (const p of patches) {
            const far = Math.hypot(x - p.x * wide, y - p.y * high) / (p.r * side)
            if (far < 1) ink += p.strong * (1 - far * far) ** 2
          }
          tones.push(ink)
          dots.push({ x, y, r: 0 })
        }
      // From bare paper to full ink on every sheet, whatever the patches add up to.
      const [least, full] = [Math.min(...tones), Math.max(...tones)]
      dots.forEach((d, i) => {
        d.r = (dot * most * Math.sqrt(((tones[i] ?? 0) - least) / (full - least || 1))) / 2
      })
      paint()
    }

    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      press.x = e.clientX - r.left
      press.y = e.clientY - r.top
      press.goal = 1
      ask()
    }
    const leave = () => {
      press.goal = 0
      ask()
    }

    setup()
    const size = new ResizeObserver(setup)
    size.observe(canvas)
    const theme = new MutationObserver(setup)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] })
    if (!still) {
      parent.addEventListener('pointermove', move)
      parent.addEventListener('pointerleave', leave)
    }
    return () => {
      cancelAnimationFrame(frame)
      size.disconnect()
      theme.disconnect()
      parent.removeEventListener('pointermove', move)
      parent.removeEventListener('pointerleave', leave)
    }
  }, [dot, seed, most])

  return (
    <div
      data-slot="halftone"
      aria-hidden="true"
      className={cn(surface({ tone, calm }), className)}
      {...props}
    >
      <canvas ref={sheet} className="block size-full" />
    </div>
  )
}
