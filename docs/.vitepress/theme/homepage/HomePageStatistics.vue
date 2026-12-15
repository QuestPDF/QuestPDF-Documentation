<script setup lang="ts">
import { data as statistics } from "virtual:statistics";
</script>

<template>
  <ul class="statistics">
    <li v-for="statistic in statistics" :key="statistic.label">
      <a :href="statistic.link" :target="statistic.link.startsWith('http') ? '_blank' : undefined" class="statistic">
        <span class="statistic-text">
          <span class="value">{{ statistic.value }}</span>
          <span class="label">{{ statistic.label }}</span>
        </span>
      </a>
    </li>
  </ul>
</template>


<style scoped>

/* four numbers in a row, a hairline between neighbours */
.statistics {
  /* stronger than the shared divider colour, which fades into the canvas. A quarter of the page's blue, so the rules
     lean like the canvas without turning blue */
  --rule-ink: color-mix(in srgb, #2196F3 25%, var(--vp-c-text-1));
  --rule: 1px solid light-dark(
      color-mix(in srgb, var(--rule-ink) 27%, transparent),
      color-mix(in srgb, var(--rule-ink) 22%, transparent));

  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-block: 48px 40px; /* on top of the homepage column's 24px gap */
}

.statistics li + li {
  border-left: var(--rule);
}

/* each stat is a link whose parts set their own colours, so the global link hover never reaches them */
.statistic {
  --reach: 24px; /* the link fills its column and reaches this far above and below the text, outside the layout */

  display: block;
  padding-block: var(--reach);
  margin-block: calc(-1 * var(--reach));
}

.statistic-text {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: fit-content;
  margin-inline: auto;
  border-radius: 8px;
}

.statistic:focus-visible {
  outline: none;
}

.statistic:focus-visible .statistic-text {
  outline: var(--focus-ring);
  outline-offset: 6px;
}

.value {
  font-size: 1.5rem;
  line-height: 1;
  font-weight: 600;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
  color: var(--ink-title);
}

.label {
  font-size: 1rem;
  line-height: 1.5rem;
  white-space: nowrap;
  color: var(--vp-c-text-2);
}

/* grey text collides with the light canvas, and regular text looks thinner on white, so half a weight step up */
html:not(.dark) .label {
  font-weight: 450;
  color: color-mix(in srgb, var(--vp-c-text-1) 82%, transparent);
}

/* the same growth as the reseller logos on the pricing page; colours stay as they are */
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .statistic-text {
    transition: transform 0.2s ease-in-out;
  }

  .statistic:hover .statistic-text {
    transform: scale(1.08);
  }
}


/* Two by two, the hairlines form a cross */

@media screen and (max-width: 860px) {
  .statistics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .statistics li:nth-child(odd) {
    border-left: 0;
  }

  /* up to the hairline between the two rows */
  .statistic {
    --reach: 16px;
  }

  .statistics li:nth-child(-n + 2) {
    border-bottom: var(--rule);
    padding-bottom: 16px;
  }

  .statistics li:nth-child(n + 3) {
    padding-top: 16px;
  }
}

/* half a phone is narrower than the longest label, which then takes two lines and stays off the hairline */
@media screen and (max-width: 520px) {
  .label {
    padding-inline: 8px;
    white-space: normal;
    text-align: center;
    text-wrap: balance;
  }
}

</style>
