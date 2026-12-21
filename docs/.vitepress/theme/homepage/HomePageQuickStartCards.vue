<script setup lang="ts">
import type { IconDefinition } from "@fortawesome/fontawesome-common-types";
import { faArrowRightArrowLeft, faBolt, faCode, faCodeBranch, faComments, faLightbulbOn, faPuzzlePiece, faShieldCheck } from "@fortawesome/pro-regular-svg-icons";
import Icon from "../Icon.vue";
import ChangeFigure from "./figures/ChangeFigure.vue";
import ThreadFigure from "./figures/ThreadFigure.vue";

interface Card {
  kind: "code-card" | "agent-card";
  title: string;
  label: string;
  notes: {
    icon: IconDefinition;
    text: string;
  }[];
}

const cards: Card[] = [
  {
    kind: "code-card",
    title: "Create and review in C#",
    label: "Why write documents in C#",
    notes: [
      { icon: faCode, text: "Write loops and conditions in C#, not templates" },
      { icon: faPuzzlePiece, text: "Build reusable components with classes and methods" },
      { icon: faLightbulbOn, text: "Use IntelliSense, type checking and refactoring in IDE" },
      { icon: faCodeBranch, text: "Track changes and easily review in version-control" }
    ]
  },
  {
    kind: "agent-card",
    title: "Develop with AI agents",
    label: "How an AI assistant helps",
    notes: [
      { icon: faArrowRightArrowLeft, text: "Easily migrate legacy HTML reports to QuestPDF" },
      { icon: faComments, text: "Create and edit documents confidently with prompts" },
      { icon: faBolt, text: "Ship new documents and changes much faster" },
      { icon: faShieldCheck, text: "Keep AI changes type-checked and reviewable" }
    ]
  }
];
</script>

<template>
  <div class="quick-start-cards">
    <article v-for="card of cards" :key="card.kind" class="panel-cell quick-start-card" :class="card.kind">
      <h3 class="card-title">{{ card.title }}</h3>

      <ul class="notes" :aria-label="card.label">
        <li v-for="note of card.notes" :key="note.text" class="note">
          <Icon :icon="note.icon" />
          <span>{{ note.text }}</span>
        </li>
      </ul>

      <div class="card-figure">
        <ChangeFigure v-if="card.kind === 'code-card'" />
        <ThreadFigure v-else />
      </div>
    </article>
  </div>
</template>

<style scoped>

.quick-start-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.quick-start-card + .quick-start-card {
  border-left: 1px solid var(--vp-c-divider);
}

.quick-start-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.code-card {
  --tint: light-dark(#0288D1, #80C8FF);
}

.agent-card {
  --tint: light-dark(#5E35B1, #B388FF);
  --mark: light-dark(#7E57C2, #8F6CE0);
}

/* the cards' own glows, over the shared panel's sheen */
html.dark .code-card {
  background-image:
      radial-gradient(ellipse 90% 55% at 0% 64px, color-mix(in srgb, #64B5F6 10%, transparent), transparent),
      radial-gradient(ellipse 50% 30% at 0% 64px, color-mix(in srgb, #29B6F6 4%, transparent), transparent);
}

html.dark .agent-card {
  background-image:
      radial-gradient(ellipse 90% 55% at 0% 64px, color-mix(in srgb, #9575CD 10%, transparent), transparent),
      radial-gradient(ellipse 50% 30% at 0% 64px, color-mix(in srgb, #AB47BC 4%, transparent), transparent);
}

html.dark .quick-start-card .card-title {
  color: color-mix(in srgb, var(--tint) 60%, var(--vp-c-text-1));
}

.card-figure {
  container-type: inline-size;
  margin-top: auto; /* the two figures stay level when one list wraps further */
  padding-top: 48px;
}

/* narrow cards: the figures are up to 356px wide, and their glyphs shrink less, as far as
   their tiles have room */
@container (max-width: 355px) {
  .card-figure > .sf {
    zoom: 0.8;
  }

  .card-figure :deep(.icon) {
    font-size: 1.25em;
  }
}

@container (max-width: 284px) {
  .card-figure > .sf {
    zoom: 0.74;
  }
}

@container (max-width: 262px) {
  .card-figure > .sf {
    zoom: 0.62;
  }
}

@media screen and (max-width: 760px) {
  .quick-start-cards {
    grid-template-columns: minmax(0, 1fr);
  }

  .quick-start-card + .quick-start-card {
    border-left: none;
    border-top: 1px solid var(--vp-c-divider);
  }
}

</style>
