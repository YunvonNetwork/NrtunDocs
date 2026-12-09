import { ref } from 'vue'

export interface ExportedParticle {
  x: number
  y: number
  vx: number
  vy: number
  baseRadius: number
  alpha: number
  isAccent: boolean
}

export interface MeshSnapshot {
  width: number
  height: number
  particles: ExportedParticle[]
}

type SnapshotProvider = () => MeshSnapshot | null

const GLOBAL_PROVIDER_KEY = '__NT_DOCS_MESH_PROVIDER__'
const isLeavingToConsole = ref(false)
let lifecycleBound = false

function getGlobalProvider(): SnapshotProvider | null {
  if (typeof window === 'undefined') return null
  return ((window as any)[GLOBAL_PROVIDER_KEY] as SnapshotProvider | null) || null
}

function setGlobalProvider(provider: SnapshotProvider | null) {
  if (typeof window === 'undefined') return
  ;(window as any)[GLOBAL_PROVIDER_KEY] = provider
}

function ensureLifecycleResetBound() {
  if (lifecycleBound || typeof window === 'undefined') return
  lifecycleBound = true
  window.addEventListener('pageshow', () => {
    isLeavingToConsole.value = false
  })
  window.addEventListener('focus', () => {
    if (isLeavingToConsole.value) {
      isLeavingToConsole.value = false
    }
  })
}

export function registerDocsMeshProvider(provider: SnapshotProvider) {
  setGlobalProvider(provider)
  return () => {
    if (getGlobalProvider() === provider) {
      setGlobalProvider(null)
    }
  }
}

function encodeBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function buildMeshHash(): string {
  const isDark = document.documentElement.classList.contains('dark')
  const themeParam = `nt_theme=${isDark ? 'dark' : 'light'}`
  const snap = getGlobalProvider()?.()
  if (!snap || !snap.particles.length || snap.width <= 0 || snap.height <= 0) {
    return `#${themeParam}`
  }
  const payload = {
    v: 1,
    t: Date.now(),
    w: Math.round(snap.width),
    h: Math.round(snap.height),
    d: isDark ? 1 : 0,
    p: snap.particles.map((pt) => [
      Math.round(pt.x * 10) / 10,
      Math.round(pt.y * 10) / 10,
      Math.round(pt.vx * 1000) / 1000,
      Math.round(pt.vy * 1000) / 1000,
      Math.round(pt.baseRadius * 100) / 100,
      Math.round(pt.alpha * 100) / 100,
      pt.isAccent ? 1 : 0,
    ]),
  }
  try {
    const encoded = encodeBase64Url(JSON.stringify(payload))
    return `#${themeParam}&nt_mesh=${encoded}`
  } catch {
    return `#${themeParam}`
  }
}

export function useConsoleHandoff() {
  ensureLifecycleResetBound()

  function navigateToConsole(event?: MouseEvent, targetHref = 'https://console.nrtun.com/') {
    if (
      event &&
      (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
    ) {
      return
    }
    event?.preventDefault()
    if (isLeavingToConsole.value) return

    isLeavingToConsole.value = true
    const cleanHref = targetHref.split('#')[0]

    window.setTimeout(() => {
      const hash = buildMeshHash()
      window.location.assign(`${cleanHref}${hash}`)
    }, 150)
  }

  return {
    isLeavingToConsole,
    navigateToConsole,
  }
}
