---
layout: page
sidebar: false
aside: false
title: Companion App
# The film's screenshot is the first thing on the page, so it is fetched while the page loads and is there at first paint.
# Picked by the system's colour scheme; srcset and sizes repeat the film's own in HomePageCompanionVideo.vue and CompanionFeatures.vue.
head:
  - - link
    - rel: preload
      as: image
      fetchpriority: high
      media: "(prefers-color-scheme: light)"
      imagesrcset: /companion/video/light-480p.webp 854w, /companion/video/light-720p.webp 1280w, /companion/video/light-1440p.webp 2560w
      imagesizes: "(min-width: 1184px) 1120px, (min-width: 768px) calc(100vw - 64px), calc(100vw - 48px)"
  - - link
    - rel: preload
      as: image
      fetchpriority: high
      media: "(prefers-color-scheme: dark)"
      imagesrcset: /companion/video/dark-480p.webp 854w, /companion/video/dark-720p.webp 1280w, /companion/video/dark-1440p.webp 2560w
      imagesizes: "(min-width: 1184px) 1120px, (min-width: 768px) calc(100vw - 64px), calc(100vw - 48px)"
---

<script setup>
import CompanionFeatures from './.vitepress/theme/companionFeatures/CompanionFeatures.vue';
</script>

<CompanionFeatures />
