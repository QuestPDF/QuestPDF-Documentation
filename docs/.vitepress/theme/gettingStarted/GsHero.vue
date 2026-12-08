<script setup lang="ts">
/* the page's title and lead */
defineProps<{ lead: string }>();
</script>

<template>
  <header class="section-header with-lead gs-hero">
    <h1>Getting started</h1>
    <p class="sub-header">{{ lead }}</p>
  </header>
</template>
