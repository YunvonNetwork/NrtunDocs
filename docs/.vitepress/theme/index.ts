import { computed, defineComponent, h } from 'vue'
import { useData } from 'vitepress'
import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import AuraFooter from './AuraFooter.vue'
import AuraNodeMeshCanvas from './AuraNodeMeshCanvas.vue'
import './aura.css'

const AuraLayout = defineComponent({
  name: 'AuraLayout',
  setup() {
    const { frontmatter } = useData()
    const isHome = computed(() => frontmatter.value.layout === 'home')

    return () =>
      h(DefaultTheme.Layout, null, {
        'layout-top': () => (isHome.value ? h(AuraNodeMeshCanvas, { nodeCount: 32 }) : null),
        'layout-bottom': () => h(AuraFooter),
      })
  },
})

export default {
  extends: DefaultTheme,
  Layout: AuraLayout,
} satisfies Theme
