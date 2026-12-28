'use client'

import { type ComponentProps, useEffect, useRef } from 'react'
import { cn } from '@/lib/cn'

const COLOURS = ['--brand', '--brand', '--brand-line', '--foreground', '--chart-2', '--chart-4']

export interface ConfettiOptions {
  /** How many pieces. */
  count?: number
  /** Names of colour tokens, read from the element it starts at, so it fits the theme there. */
  colors?: string[]
}

/**
 * Throws a handful of paper trimmings from the middle of an element: cut strips and punched-out dots that
 * turn and fall. The canvas exists only while they are in the air. Does nothing under reduced motion.
 */
export function throwConfetti(from: Element, { count = 56, colors = COLOURS }: ConfettiOptions = {}) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const scale = Math.min(devicePixelRatio, 2)
  canvas.width = innerWidth * scale
  canvas.height = innerHeight * scale
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60'
  document.body.append(canvas)

  const box = from.getBoundingClientRect()
  const tokens = getComputedStyle(from)
  const between = (a: number, b: number) => a + Math.random() * (b - a)
  const pieces = Array.from({ length: count }, (_, i) => {
    // Mostly up, thinning out to the sides.
    const angle = -Math.PI / 2 + (Math.random() + Math.random() - 1) * 1.15
    const speed = between(560, 1240)
    return {
      x: box.left + box.width * between(0.25, 0.75),
      y: box.top + box.height / 2,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      turn: between(0, Math.PI * 2),
      spin: between(-5, 5),
      flip: between(0, Math.PI * 2),
      flipping: between(5, 11),
      size: between(8, 14),
      dot: i % 3 === 0,
      fades: between(1.1, 1.7),
      colour: tokens.getPropertyValue(colors[i % colors.length] as string),
    }
  })

  let last = performance.now()
  let age = 0
  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.04)
    last = now
    age += dt
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.clearRect(0, 0, innerWidth, innerHeight)
    let alive = false
    for (const p of pieces) {
      const drag = Math.exp(-2.4 * dt)
      p.vx *= drag
      p.vy = p.vy * drag + 1150 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.turn += p.spin * dt
      p.flip += p.flipping * dt
      const alpha = Math.min(1, (p.fades - age) / 0.35)
      if (alpha <= 0 || p.y > innerHeight + 20) continue
      alive = true
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(p.x, p.y)
      ctx.rotate(p.turn)
      ctx.scale(1, Math.cos(p.flip))
      ctx.fillStyle = p.colour
      if (p.dot) {
        ctx.beginPath()
        ctx.arc(0, 0, p.size * 0.34, 0, Math.PI * 2)
        ctx.fill()
      } else ctx.fillRect(-p.size / 2, -p.size / 5, p.size, p.size / 2.5)
      ctx.restore()
    }
    if (alive) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}

export interface ConfettiProps extends ComponentProps<'span'>, ConfettiOptions {
  /** Throws once each time this turns true. */
  fire: boolean
}

/** Wrap the thing that succeeded. For anything more unusual call `throwConfetti(element)` yourself. */
export function Confetti({ fire, count, colors, className, ...props }: ConfettiProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const before = useRef(fire)
  useEffect(() => {
    if (fire && !before.current && ref.current) throwConfetti(ref.current, { count, colors })
    before.current = fire
  }, [fire, count, colors])
  return <span ref={ref} data-slot="confetti" className={cn('inline-block', className)} {...props} />
}
