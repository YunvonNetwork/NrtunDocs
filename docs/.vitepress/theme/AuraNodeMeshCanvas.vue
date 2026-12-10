<template>
  <div class="aura-node-mesh-layer" aria-hidden="true">
    <canvas ref="canvasRef" class="aura-node-mesh-canvas" />
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { registerDocsMeshProvider } from './useConsoleHandoff'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  baseRadius: number
  alpha: number
  isAccent: boolean
  seed: number
}

const props = withDefaults(
  defineProps<{
    nodeCount?: number
  }>(),
  {
    nodeCount: 30,
  },
)

const canvasRef = ref<HTMLCanvasElement | null>(null)
let ctx: CanvasRenderingContext2D | null = null
let rafId = 0
let width = 0
let height = 0
let dpr = 1
let lastTime = 0
let isDark = false
let particles: Particle[] = []
let themeObserver: MutationObserver | null = null
let unregisterProvider: (() => void) | null = null

// 与 NatureTunnel Homepage / Console v3 NodeMeshCanvas ambient 模式一致的物理与视觉参数
const LINK_DIST = 175
const TARGET_MAX_SPEED = 0.52
const AMBIENT_FRAME_INTERVAL_MS = 1000 / 30

function syncTheme() {
  isDark = document.documentElement.classList.contains('dark')
}

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

function initParticles() {
  const list: Particle[] = []
  const count = width < 640 ? Math.max(16, Math.round(props.nodeCount * 0.6)) : props.nodeCount
  for (let i = 0; i < count; i++) {
    const x = 12 + Math.random() * Math.max(24, width - 24)
    const y = 12 + Math.random() * Math.max(24, height - 24)
    const baseSpeed = 0.38
    const angle = Math.random() * Math.PI * 2
    const speed = baseSpeed * (0.55 + Math.random() * 0.9)
    const baseRadius = 2.2 + Math.random() * 1.4
    list.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: baseRadius,
      baseRadius,
      alpha: 0.32 + Math.random() * 0.18,
      isAccent: i % 2 === 0,
      seed: Math.random() * Math.PI * 2,
    })
  }
  particles = list
}

function resizeCanvas() {
  const canvas = canvasRef.value
  if (!canvas) return
  const prevW = width
  const prevH = height
  width = window.innerWidth
  height = window.innerHeight
  dpr = Math.min(window.devicePixelRatio || 1, 2)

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
      p.x = Math.max(12, Math.min(width - 12, p.x * sx))
      p.y = Math.max(12, Math.min(height - 12, p.y * sy))
    }
  }
  drawFrame(0)
}

function drawFrame(dt: number) {
  if (!ctx || width <= 0 || height <= 0) return
  const accentRgb = isDark ? '52, 211, 153' : '16, 185, 129'
  const mutedRgb = isDark ? '148, 163, 184' : '100, 116, 139'

  ctx.clearRect(0, 0, width, height)

  for (const p of particles) {
    if (dt > 0) {
      const speed = Math.hypot(p.vx, p.vy)
      if (speed > TARGET_MAX_SPEED) {
        const damp = Math.pow(0.955, dt)
        p.vx *= damp
        p.vy *= damp
      } else if (speed < 0.16) {
        const ang = Math.atan2(p.vy, p.vx) || p.seed
        p.vx = Math.cos(ang) * 0.28
        p.vy = Math.sin(ang) * 0.28
      }

      p.radius += (p.baseRadius - p.radius) * Math.min(1, 0.15 * dt)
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

  const linkDistSq = LINK_DIST * LINK_DIST
  ctx.lineWidth = 0.9
  for (let i = 0; i < particles.length; i++) {
    const a = particles[i]
    for (let j = i + 1; j < particles.length; j++) {
      const b = particles[j]
      const dx = a.x - b.x
      const dy = a.y - b.y
      const distSq = dx * dx + dy * dy
      if (distSq < linkDistSq) {
        const dist = Math.sqrt(distSq)
        const ratio = 1 - dist / LINK_DIST
        const bothAccent = a.isAccent && b.isAccent
        const lineAlpha = ratio * (bothAccent ? 0.24 : 0.16)
        ctx.strokeStyle = `rgba(${bothAccent ? accentRgb : mutedRgb}, ${lineAlpha.toFixed(3)})`
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
    }
  }

  for (const p of particles) {
    const rgb = p.isAccent ? accentRgb : mutedRgb
    ctx.fillStyle = `rgba(${rgb}, ${p.alpha.toFixed(3)})`
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
    ctx.fill()
  }
}

function tick(now: number) {
  if (!lastTime) lastTime = now
  const elapsed = now - lastTime
  if (elapsed >= AMBIENT_FRAME_INTERVAL_MS) {
    const dt = Math.min(3.5, elapsed / 16.667)
    lastTime = now
    drawFrame(dt)
  }
  rafId = requestAnimationFrame(tick)
}

onMounted(() => {
  syncTheme()
  resizeCanvas()
  window.addEventListener('resize', resizeCanvas)

  themeObserver = new MutationObserver(() => {
    syncTheme()
    drawFrame(0)
  })
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })

  unregisterProvider = registerDocsMeshProvider(() => ({
    width,
    height,
    particles: particles.map((p) => ({
      x: p.x,
      y: p.y,
      vx: p.vx,
      vy: p.vy,
      baseRadius: p.baseRadius,
      alpha: p.alpha,
      isAccent: p.isAccent,
    })),
  }))

  if (!prefersReducedMotion()) {
    rafId = requestAnimationFrame(tick)
  }
})

onBeforeUnmount(() => {
  if (rafId) cancelAnimationFrame(rafId)
  themeObserver?.disconnect()
  window.removeEventListener('resize', resizeCanvas)
  unregisterProvider?.()
  unregisterProvider = null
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
