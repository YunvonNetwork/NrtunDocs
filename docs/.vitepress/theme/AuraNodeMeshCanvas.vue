<template>
  <div class="aura-node-mesh-layer" aria-hidden="true">
    <canvas ref="canvasRef" class="aura-node-mesh-canvas" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
  isAccent: boolean
  seed: number
}

const props = withDefaults(
  defineProps<{
    nodeCount?: number
  }>(),
  {
    nodeCount: 32,
  },
)

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let rafId = 0
let ro: ResizeObserver | null = null
let themeObserver: MutationObserver | null = null
let width = 0
let height = 0
let dpr = 1
let lastTime = 0
let particles: Particle[] = []

function isDarkTheme(): boolean {
  return document.documentElement.classList.contains('dark')
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

function initParticles() {
  particles = []
  const count = width < 640 ? Math.max(16, Math.round(props.nodeCount * 0.6)) : props.nodeCount
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = 0.22 + Math.random() * 0.28
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 1.5 + Math.random() * 1.6,
      alpha: 0.35 + Math.random() * 0.45,
      isAccent: i % 3 === 0,
      seed: Math.random() * Math.PI * 2,
    })
  }
}

function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.parentElement?.getBoundingClientRect()
  const nextW = Math.max(1, Math.floor(rect?.width || window.innerWidth))
  const nextH = Math.max(1, Math.floor(rect?.height || window.innerHeight))
  dpr = Math.min(window.devicePixelRatio || 1, 2)

  const prevW = width
  const prevH = height
  width = nextW
  height = nextH

  canvas.width = Math.floor(width * dpr)
  canvas.height = Math.floor(height * dpr)
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`

  ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  if (particles.length === 0) {
    initParticles()
  } else if (prevW > 0 && prevH > 0) {
    const sx = width / prevW
    const sy = height / prevH
    for (const p of particles) {
      p.x = Math.max(8, Math.min(width - 8, p.x * sx))
      p.y = Math.max(8, Math.min(height - 8, p.y * sy))
    }
  }
  drawFrame(0)
}

function drawFrame(dt: number) {
  if (!ctx || width <= 0 || height <= 0) return
  const dark = isDarkTheme()
  const accentRgb = dark ? '52, 211, 153' : '16, 185, 129'
  const mutedRgb = dark ? '148, 163, 184' : '100, 116, 139'
  const linkDist = 175

  ctx.clearRect(0, 0, width, height)

  for (const p of particles) {
    if (dt > 0) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      if (p.x < 12) {
        p.x = 12
        p.vx = Math.abs(p.vx)
      } else if (p.x > width - 12) {
        p.x = width - 12
        p.vx = -Math.abs(p.vx)
      }
      if (p.y < 12) {
        p.y = 12
        p.vy = Math.abs(p.vy)
      } else if (p.y > height - 12) {
        p.y = height - 12
        p.vy = -Math.abs(p.vy)
      }
    }
  }

  // Draw links
  for (let i = 0; i < particles.length; i++) {
    const a = particles[i]
    for (let j = i + 1; j < particles.length; j++) {
      const b = particles[j]
      const dx = a.x - b.x
      const dy = a.y - b.y
      const dist = Math.hypot(dx, dy)
      if (dist < linkDist) {
        const ratio = 1 - dist / linkDist
        const useAccent = a.isAccent || b.isAccent
        const lineAlpha = ratio * (useAccent ? (dark ? 0.24 : 0.2) : dark ? 0.14 : 0.11)
        ctx.strokeStyle = `rgba(${useAccent ? accentRgb : mutedRgb}, ${lineAlpha.toFixed(3)})`
        ctx.lineWidth = useAccent ? 1.05 : 0.85
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
    }
  }

  // Draw nodes
  for (const p of particles) {
    const rgb = p.isAccent ? accentRgb : mutedRgb
    const nodeAlpha = p.alpha * (p.isAccent ? (dark ? 0.72 : 0.62) : dark ? 0.48 : 0.4)
    ctx.fillStyle = `rgba(${rgb}, ${nodeAlpha.toFixed(3)})`
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
    ctx.fill()
  }
}

function tick(now: number) {
  if (!lastTime) lastTime = now
  const dt = Math.min(3.5, (now - lastTime) / 16.667)
  lastTime = now
  drawFrame(dt)
  rafId = requestAnimationFrame(tick)
}

onMounted(() => {
  resizeCanvas()
  const parent = canvasRef.value?.parentElement
  if (parent && typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => resizeCanvas())
    ro.observe(parent)
  }
  window.addEventListener('resize', resizeCanvas)

  themeObserver = new MutationObserver(() => drawFrame(0))
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })

  if (!prefersReducedMotion()) {
    rafId = requestAnimationFrame(tick)
  }
})

onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId)
  ro?.disconnect()
  themeObserver?.disconnect()
  window.removeEventListener('resize', resizeCanvas)
})
</script>

<style scoped>
.aura-node-mesh-layer {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
  pointer-events: none;
  overflow: hidden;
}

.aura-node-mesh-canvas {
  display: block;
  width: 100%;
  height: 100%;
}
</style>
