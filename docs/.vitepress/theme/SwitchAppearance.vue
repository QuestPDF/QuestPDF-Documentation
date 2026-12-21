<script setup>
import { inject, ref, watchPostEffect } from "vue";
import { useData } from "vitepress/dist/client/theme-default/composables/data.js";
import VPSwitch from "vitepress/dist/client/theme-default/components/VPSwitch.vue";

/* VitePress's VPSwitchAppearance, taken in through the alias in config.ts, with its hint moved from the title attribute
   to data-tooltip: in the bar VitepressAdjustments.css draws it as a tooltip like the search button's, and a title
   would add the browser's own beside it. */
const { isDark, theme } = useData();
const toggleAppearance = inject("toggle-appearance", () => {
	isDark.value = !isDark.value;
});
const switchTitle = ref("");
watchPostEffect(() => {
	switchTitle.value = isDark.value ? theme.value.lightModeSwitchTitle || "Switch to light theme" : theme.value.darkModeSwitchTitle || "Switch to dark theme";
});
</script>

<template>
  <VPSwitch
    :data-tooltip="switchTitle"
    class="VPSwitchAppearance"
    :aria-label="theme.darkModeSwitchLabel || 'Appearance'"
    :aria-checked="isDark"
    @click="toggleAppearance"
  >
    <span class="vpi-sun sun" aria-hidden="true" />
    <span class="vpi-moon moon" aria-hidden="true" />
  </VPSwitch>
</template>

<style scoped>
.sun {
  opacity: 1;
}

.moon {
  opacity: 0;
}

.dark .sun {
  opacity: 0;
}

.dark .moon {
  opacity: 1;
}

.dark .VPSwitchAppearance :deep(.check) {
  transform: translateX(calc(1.125rem * var(--vp-direction-multiplier)));
}
</style>
