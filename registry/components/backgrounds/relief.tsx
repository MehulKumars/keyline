'use client'

import { type ComponentProps, useEffect, useRef } from 'react'
import { cn } from '@/lib/cn'

/*
 * Blind embossing: rings pressed into paper without ink, seen only by their shadows. The inner one is a
 * circle, the outer one a square, and each ring on the way is a little more of the other. Around them the
 * paper is flat, so text can stand next to it.
 */
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'
const FRAGMENT = `
precision highp float;
uniform vec2 centre, sun;
uniform float ring, rings, depth, turn;
uniform vec3 paper, shade, shine;
float height(vec2 p) {
  p = abs(mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p) + 1e-3;
  float m = max(p.x, p.y);
  float d = length(p);
  // Which ring is this? Its shape depends on the answer, so guess and correct a few times.
  for (int i = 0; i < 5; i++) {
    float out_ = clamp(d / (ring * rings), 0., 1.);
    float n = 2. + 12. * out_ * out_ * out_;
    d = m * pow(pow(p.x / m, n) + pow(p.y / m, n), 1. / n);
  }
  d /= ring;
  if (d > rings) return 0.;
  float t = fract(d);
  return smoothstep(.30, .44, t) - smoothstep(.70, .84, t);
}
void main() {
  vec2 p = gl_FragCoord.xy - centre;
  float e = 1.2;
  vec2 slope = vec2(height(p + vec2(e, 0.)) - height(p - vec2(e, 0.)), height(p + vec2(0., e)) - height(p - vec2(0., e)));
  float lit = dot(-slope * ring * .045, sun);
  vec3 c = mix(paper, shade, clamp(-lit, 0., 1.) * depth);
  c = mix(c, shine, clamp(lit, 0., 1.) * depth);
  gl_FragColor = vec4(c, 1.);
}`

const PAPER = { quiet: 'bg-sunken', soft: 'bg-brand-soft', brand: 'bg-brand' } as const

export interface ReliefProps extends Omit<ComponentProps<'div'>, 'children'> {
  tone?: keyof typeof PAPER
  /** Above 1 is finer, below 1 is bolder. */
  density?: number
  /** How many, from the circle in the middle to the square outside. */
  rings?: number
  /** Turns them. 0 is upright. */
  seed?: number
  /** Where the centre is, in percent from the left and top. */
  at?: [number, number]
  /** 0 is flat paper, 1 is a deep press. */
  depth?: number
}

/**
 * The light swings slowly to and fro. It draws about 20 pictures a second, stops when it is off screen or
 * the tab is hidden, and stands still under reduced motion. Without WebGL the plain paper colour stays.
 */
export function Relief({
  tone = 'quiet',
  density = 1,
  rings = 9,
  seed = 0,
  at = [76, 50],
  depth = 0.5,
  className,
  ...props
}: ReliefProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [x, y] = at

  useEffect(() => {
    const box = ref.current
    const canvas = box?.querySelector('canvas')
    const gl = canvas?.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
    if (!box || !canvas || !gl) return
    const program = gl.createProgram()
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, FRAGMENT],
    ] as const) {
      const shader = gl.createShader(type)
      if (!shader) return
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    // biome-ignore lint/correctness/useHookAtTopLevel: a WebGL call, not a React hook
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.bindAttribLocation(program, 0, 'p')
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0)
    const uniform = (name: string) => gl.getUniformLocation(program, name)

    // Tokens can be in any colour notation. A one pixel canvas turns them into numbers.
    const pot = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    const mix = (colour: string): [number, number, number] => {
      if (!pot) return [0, 0, 0]
      pot.clearRect(0, 0, 1, 1)
      pot.fillStyle = colour
      pot.fillRect(0, 0, 1, 1)
      const [r = 0, g = 0, b = 0] = pot.getImageData(0, 0, 1, 1).data
      return [r / 255, g / 255, b / 255]
    }

    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const scale = Math.min(devicePixelRatio, 1.5)
    let time = 0
    const draw = () => {
      // Always from the upper left. From below, the eye would read hills as hollows.
      const angle = 2.36 + Math.sin((time / 26) * Math.PI * 2) * 0.62
      gl.uniform2f(uniform('sun'), Math.cos(angle), Math.sin(angle))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const setup = () => {
      const style = getComputedStyle(box)
      canvas.width = Math.max(1, Math.round(box.offsetWidth * scale))
      canvas.height = Math.max(1, Math.round(box.offsetHeight * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uniform('centre'), (canvas.width * x) / 100, canvas.height * (1 - y / 100))
      gl.uniform1f(uniform('ring'), (32 / density) * scale)
      gl.uniform1f(uniform('rings'), rings)
      gl.uniform1f(uniform('depth'), depth)
      gl.uniform1f(uniform('turn'), seed * 0.37)
      gl.uniform3fv(uniform('paper'), mix(style.backgroundColor))
      gl.uniform3fv(uniform('shade'), mix(style.getPropertyValue('--shade')))
      gl.uniform3fv(uniform('shine'), mix(style.getPropertyValue('--shine')))
      draw()
    }

    let frame = 0
    let last = 0
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop)
      if (now - last < 50) return
      time += Math.min((now - last) / 1000, 0.1)
      last = now
      draw()
    }
    let seen = false
    const run = () => {
      cancelAnimationFrame(frame)
      if (seen && !still.matches) frame = requestAnimationFrame(loop)
    }
    const watch = new IntersectionObserver(([entry]) => {
      seen = !!entry?.isIntersecting
      run()
    })
    const resize = new ResizeObserver(setup)
    const theme = new MutationObserver(setup)
    setup()
    watch.observe(box)
    resize.observe(box)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] })
    still.addEventListener('change', run)
    return () => {
      cancelAnimationFrame(frame)
      watch.disconnect()
      resize.disconnect()
      theme.disconnect()
      still.removeEventListener('change', run)
      gl.deleteProgram(program)
    }
  }, [density, rings, seed, depth, x, y])

  return (
    <div
      ref={ref}
      data-slot="relief"
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 overflow-clip',
        '[--shade:var(--border-strong)] [--shine:var(--color-white)] dark:[--shade:var(--color-black)] dark:[--shine:var(--border-strong)]',
        tone === 'soft' && '[--shade:var(--brand-line)] dark:[--shine:var(--brand-line)]',
        tone === 'brand' &&
          '[--shade:var(--color-black)] [--shine:var(--color-white)] dark:[--shine:var(--color-white)]',
        PAPER[tone],
        className,
      )}
      {...props}
    >
      <canvas className="block size-full" />
    </div>
  )
}
