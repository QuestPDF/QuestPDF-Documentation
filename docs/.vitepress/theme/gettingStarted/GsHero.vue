<script setup lang="ts">
/* PROTOTYPE: the merged page's title and lead */
defineProps<{ lead?: string }>();

</script>

<template>
  <header class="section-header with-lead gs-hero">
    <h1>Getting started</h1>
    <p class="sub-header">{{ lead ?? "Build a real invoice from scratch, and watch it take shape as you type." }}</p>
  </header>
</template>

