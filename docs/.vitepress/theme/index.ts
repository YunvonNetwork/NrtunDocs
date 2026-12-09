import { computed, defineComponent, h, onBeforeUnmount, onMounted, watch } from 'vue'
import { useData } from 'vitepress'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import AuraFooter from './AuraFooter.vue'
import AuraNodeMeshCanvas from './AuraNodeMeshCanvas.vue'
import { useConsoleHandoff } from './useConsoleHandoff'
import './aura.css'

const AuraLayout = defineComponent({
  name: 'AuraLayout',
  setup() {
    const { frontmatter } = useData()
    const isHome = computed(() => frontmatter.value.layout === 'home')
    const { isLeavingToConsole, navigateToConsole } = useConsoleHandoff()

    function onDocumentClick(event: MouseEvent) {
      if (!isHome.value) return
      const target = event.target as HTMLElement | null
      const anchor = target?.closest?.('a') as HTMLAnchorElement | null
      if (!anchor || !anchor.href) return
      if (!anchor.href.startsWith('https://console.nrtun.com')) return
      navigateToConsole(event, anchor.href)
    }

    watch(isLeavingToConsole, (leaving) => {
      if (typeof document === 'undefined') return
      document.documentElement.classList.toggle('aura-leaving-console', leaving)
    })

    onMounted(() => {
      document.addEventListener('click', onDocumentClick, true)
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', onDocumentClick, true)
      document.documentElement.classList.remove('aura-leaving-console')
    })

    return () =>
      h(DefaultTheme.Layout, null, {
        'layout-top': () => (isHome.value ? h(AuraNodeMeshCanvas, { nodeCount: 30 }) : null),
        'layout-bottom': () => h(AuraFooter),
      })
  },
})

export default {
  extends: DefaultTheme,
  Layout: AuraLayout,
} satisfies Theme
