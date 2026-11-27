<template>
  <component
    :is="iconComponent"
    :size="size"
    :weight="weight"
    class="inline-block shrink-0"
    aria-hidden="true"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import {
  PhWallet,
  PhHouse,
  PhReceipt,
  PhChartPieSlice,
  PhBell,
  PhTrendUp,
  PhPlus,
  PhMinus,
  PhScan,
  PhTag,
  PhArrowsClockwise,
  PhPaperPlaneTilt,
  PhDownloadSimple,
  PhTrash,
  PhPencilSimple,
  PhCheck,
  PhX,
  PhCaretLeft,
  PhCaretDown,
  PhCaretRight,
  PhArrowUpRight,
  PhArrowUp,
  PhArrowDown,
  PhEye,
  PhEyeSlash,
  PhMagnifyingGlass,
  PhSun,
  PhMoon,
  PhSignOut,
  PhCalendarBlank,
  PhFunnel,
  PhInfo,
  PhWarning,
  PhShieldCheck,
  PhList,
  PhCheckCircle,
  PhXCircle,
  PhLightbulb,
  PhClock,
  PhCopy
} from '@phosphor-icons/vue'

export type IconName =
  | 'wallet'
  | 'home'
  | 'list'
  | 'pie'
  | 'bell'
  | 'trend'
  | 'plus'
  | 'minus'
  | 'scan'
  | 'tag'
  | 'repeat'
  | 'send'
  | 'download'
  | 'trash'
  | 'edit'
  | 'check'
  | 'check-circle'
  | 'close'
  | 'x-circle'
  | 'back'
  | 'chevron-down'
  | 'chevron-right'
  | 'arrow-up-right'
  | 'arrow-up'
  | 'arrow-down'
  | 'eye'
  | 'eye-off'
  | 'search'
  | 'sun'
  | 'moon'
  | 'logout'
  | 'calendar'
  | 'filter'
  | 'info'
  | 'warning'
  | 'shield'
  | 'menu'
  | 'lightbulb'
  | 'clock'
  | 'copy'

interface Props {
  name: IconName | string
  size?: number
  weight?: 'thin' | 'light' | 'regular' | 'bold' | 'fill' | 'duotone'
}

const props = withDefaults(defineProps<Props>(), {
  size: 20,
  weight: 'regular'
})

const iconMap: Record<string, unknown> = {
  wallet: PhWallet,
  home: PhHouse,
  list: PhReceipt,
  pie: PhChartPieSlice,
  bell: PhBell,
  trend: PhTrendUp,
  plus: PhPlus,
  minus: PhMinus,
  scan: PhScan,
  tag: PhTag,
  repeat: PhArrowsClockwise,
  refresh: PhArrowsClockwise,
  send: PhPaperPlaneTilt,
  download: PhDownloadSimple,
  trash: PhTrash,
  edit: PhPencilSimple,
  check: PhCheck,
  'check-circle': PhCheckCircle,
  close: PhX,
  'x-circle': PhXCircle,
  back: PhCaretLeft,
  'chevron-down': PhCaretDown,
  'chevron-right': PhCaretRight,
  'arrow-up-right': PhArrowUpRight,
  'arrow-up': PhArrowUp,
  'arrow-down': PhArrowDown,
  eye: PhEye,
  'eye-off': PhEyeSlash,
  search: PhMagnifyingGlass,
  sun: PhSun,
  moon: PhMoon,
  logout: PhSignOut,
  calendar: PhCalendarBlank,
  filter: PhFunnel,
  info: PhInfo,
  warning: PhWarning,
  shield: PhShieldCheck,
  menu: PhList,
  lightbulb: PhLightbulb,
  clock: PhClock,
  copy: PhCopy
}

const iconComponent = computed(() => iconMap[props.name] || PhInfo)
</script>
