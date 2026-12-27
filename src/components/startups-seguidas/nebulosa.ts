// Nebulosa en WebGL puro. Se importa solo cuando la sección está por verse.
import { FB, FIG, FS, G, VB, VS } from './figuras'
import type { Figura, StartupSeguida } from '@/lib/startups-seguidas-shared'

type Forma = { tilt: number; fill: number; spin?: number; sway?: number; scan?: number }
const FORMA: Record<Figura, Forma> = {
  archinode: { tilt: 0.16, spin: 1, fill: 0.84 },
  barkley: { tilt: 0.62, sway: 0.42, fill: 0.84 },
  inspectars: { tilt: 0.28, sway: 0.75, fill: 0.5, scan: 1 },
  spot: { tilt: 0.3, sway: 0.5, fill: 0.5 },
}

const PI = Math.PI
const R = Math.random
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)

export type Nebulosa = {
  ir: (slug: string) => void
  calma: (v: boolean) => void
  puntero: (x: number, y: number) => void
  destruir: () => void
}

type Opciones = {
  canvas: HTMLCanvasElement
  escena: HTMLElement
  items: StartupSeguida[]
  inicial: string
  calma: boolean
  alFallar: (fallo: boolean) => void
}

export function crearNebulosa({ canvas, escena, items, inicial, calma, alFallar }: Opciones): Nebulosa | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false })
  if (!gl) return null

  const N = window.innerWidth < 700 ? 14000 : 32000
  const item = (slug: string) => items.find((i) => i.slug === slug) ?? items[0]
  const paleta = (slug: string) => {
    const c = item(slug).colores
    return [c.a, c.b, c.k, c.g].flatMap(hex)
  }
  const crear = (slug: string) => {
    const { figura } = item(slug)
    const o = new Float32Array(N * 4)
    const { fill } = FORMA[figura]
    for (let i = 0; i < N; i++) {
      let p
      if (i / N < fill) p = FIG[figura]()
      else {
        const a = R() * 2 * PI
        const r = 0.7 + R() * 1.7
        p = [Math.cos(a) * r * 1.25, (R() * 2 - 1) * 1.35, Math.sin(a) * r * 0.7, R()]
      }
      o.set(p, i * 4)
    }
    return o
  }

  const rnd = new Float32Array(N * 4).map(() => R())
  let sel = inicial
  let quieto = calma
  let to = crear(sel)
  let from = quieto ? to : to.map((v) => v * 2.4 + G() * 0.5)
  let T = quieto ? 1 : 0
  let col = paleta(sel)
  let time = 2
  let spin = 0
  let tilt = 0
  let sway = 0
  const mouse = [0, 0]
  const eye = [0, 0]
  let raf = 0
  let last = 0
  let visible = true
  let perdido = false

  let P: WebGLProgram, Q: WebGLProgram
  let quad: WebGLBuffer, bf: WebGLBuffer, bg: WebGLBuffer, br: WebGLBuffer
  let shaders: WebGLShader[] = []

  const programa = (v: string, f: string) => {
    const p = gl.createProgram()!
    for (const [tipo, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(tipo)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      gl.attachShader(p, s)
      shaders.push(s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'shader')
    return p
  }
  const subir = () => {
    for (const [b, d] of [[bf, from], [bg, to]] as const) {
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW)
    }
  }
  const montar = () => {
    shaders = []
    P = programa(VS, FS)
    Q = programa(VB, FB)
    quad = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    bf = gl.createBuffer()!
    bg = gl.createBuffer()!
    br = gl.createBuffer()!
    gl.bindBuffer(gl.ARRAY_BUFFER, br)
    gl.bufferData(gl.ARRAY_BUFFER, rnd, gl.STATIC_DRAW)
    subir()
  }

  const dibujar = (dt: number) => {
    const caja = canvas.getBoundingClientRect()
    const st = escena.getBoundingClientRect()
    const W = canvas.offsetWidth
    const H = canvas.offsetHeight
    if (!W || !H) return
    const k = caja.width / W || 1
    const sw = st.width / k
    const sh = st.height / k
    const cx = (st.left - caja.left) / k + sw / 2
    const cy = (st.top - caja.top) / k + sh / 2
    const rad = Math.min(sw * 0.56, sh * 0.46, 370)
    const th = FORMA[item(sel).figura]
    // En movimiento reducido todo salta al estado final.
    const paso = (v: number) => (quieto ? 1 : Math.min(1, dt * v))
    T = quieto ? 1 : Math.min(1, T + dt / 2.4)
    time = quieto ? 2 : time + dt
    for (let i = 0; i < 2; i++) eye[i] += ((quieto ? 0 : mouse[i]) - eye[i]) * paso(3)
    if (th.spin) spin += quieto ? 0 : dt * 0.28
    else {
      spin -= Math.round(spin / (2 * PI)) * 2 * PI
      spin *= quieto ? 0 : Math.exp(-dt * 2.2)
    }
    const base = th.spin && quieto ? 0.5 : 0
    tilt += (th.tilt - tilt) * paso(2)
    sway += ((th.sway ?? 0) * Math.sin(time * 0.45) - sway) * paso(2)
    const rx = (quieto ? 0 : spin) + base + eye[0] * 0.28 + sway
    const ry = tilt + eye[1] * 0.16

    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const w = Math.round(W * dpr)
    const h = Math.round(H * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const meta = paleta(sel)
    col = col.map((v, i) => v + (meta[i] - v) * paso(1.8))
    const c = col
    const u = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n)

    gl.viewport(0, 0, w, h)
    gl.disable(gl.BLEND)
    gl.useProgram(Q)
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    const q0 = gl.getAttribLocation(Q, 'f')
    gl.enableVertexAttribArray(q0)
    gl.vertexAttribPointer(q0, 2, gl.FLOAT, false, 0, 0)
    gl.uniform2f(u(Q, 'res'), w, h)
    gl.uniform2f(u(Q, 'cen'), cx * dpr, h - cy * dpr)
    gl.uniform1f(u(Q, 'time'), time)
    gl.uniform3f(u(Q, 'g'), c[9], c[10], c[11])
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.useProgram(P)
    for (const [n, b] of [['f', bf], ['g', bg], ['r', br]] as const) {
      const l = gl.getAttribLocation(P, n)
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.enableVertexAttribArray(l)
      gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0)
    }
    gl.uniform1f(u(P, 'T'), T)
    gl.uniform1f(u(P, 'time'), time)
    gl.uniform1f(u(P, 'dpr'), dpr)
    gl.uniform1f(u(P, 'scan'), th.scan ? T : 0)
    gl.uniform2f(u(P, 'C'), (cx / W) * 2 - 1, 1 - (cy / H) * 2)
    gl.uniform2f(u(P, 'S'), (rad / W) * 2, (rad / H) * 2)
    gl.uniform2f(u(P, 'rot'), rx, ry)
    gl.uniform3f(u(P, 'A'), c[0], c[1], c[2])
    gl.uniform3f(u(P, 'B'), c[3], c[4], c[5])
    gl.uniform3f(u(P, 'K'), c[6], c[7], c[8])
    gl.drawArrays(gl.POINTS, 0, N)
  }

  // Con movimiento reducido no hay bucle: se pinta un cuadro cuando algo cambia.
  const cuadro = (now: number) => {
    raf = 0
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    dibujar(dt)
    if (!quieto) pedir()
  }
  const pedir = () => {
    if (!raf && visible && !document.hidden && !perdido) raf = requestAnimationFrame(cuadro)
  }
  const parar = () => {
    cancelAnimationFrame(raf)
    raf = 0
    last = 0
  }
  const revisar = () => (visible && !document.hidden ? pedir() : parar())

  try {
    montar()
  } catch (err) {
    console.error('[nebulosa]', err)
    return null
  }

  const io = new IntersectionObserver((e) => {
    visible = e[0].isIntersecting
    revisar()
  })
  io.observe(canvas)
  const ro = new ResizeObserver(() => pedir())
  ro.observe(canvas)
  const alPerder = (e: Event) => {
    e.preventDefault()
    perdido = true
    parar()
    alFallar(true)
  }
  const alVolver = () => {
    try {
      montar()
      perdido = false
      alFallar(false)
      pedir()
    } catch (err) {
      console.error('[nebulosa]', err)
    }
  }
  canvas.addEventListener('webglcontextlost', alPerder)
  canvas.addEventListener('webglcontextrestored', alVolver)
  document.addEventListener('visibilitychange', revisar)
  pedir()

  return {
    ir(slug) {
      if (slug === sel) return
      if (T < 1) {
        // Cambio a mitad de una transición: parte desde donde van las partículas.
        const f = new Float32Array(to.length)
        for (let i = 0; i < to.length; i++) {
          const t = Math.min(1, Math.max(0, T * 1.5 - rnd[(i >> 2) * 4] * 0.5))
          f[i] = from[i] + (to[i] - from[i]) * (t * t * (3 - 2 * t))
        }
        from = f
      } else from = to
      sel = slug
      to = crear(slug)
      T = quieto ? 1 : 0
      if (!perdido) subir()
      pedir()
    },
    calma(v) {
      quieto = v
      pedir()
    },
    puntero(x, y) {
      mouse[0] = x
      mouse[1] = y
    },
    destruir() {
      parar()
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener('webglcontextlost', alPerder)
      canvas.removeEventListener('webglcontextrestored', alVolver)
      document.removeEventListener('visibilitychange', revisar)
      for (const b of [quad, bf, bg, br]) gl.deleteBuffer(b)
      for (const p of [P, Q]) gl.deleteProgram(p)
      for (const s of shaders) gl.deleteShader(s)
    },
  }
}
