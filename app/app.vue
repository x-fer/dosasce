<!-- TEMPORARY UI playground: replace with real layout and pages. -->
<script setup lang="ts">
import { Menu, Settings, Trophy } from '@lucide/vue'
import { TabsContent, ToastProvider } from 'reka-ui'

const colors = ['red', 'light-red', 'green', 'light-green', 'yellow', 'light-yellow', 'black', 'white']
const variants = ['default', 'primary', 'secondary', 'outline', 'ghost'] as const
const sizes = ['sm', 'md', 'lg'] as const
const separators = ['circles', 'crosses', 'snowflake', 'christmas-tree', 'candy-cane'] as const
const logos = ['xfer', 'fer']
const tabs = [
  { value: 'all', label: 'Ukupno' },
  { value: 'high-school', label: 'Srednjoškolci' },
  { value: 'students', label: 'Studenti' }
]
const tab = ref('all')

function showToast(status?: ToastVariant) {
  toast.add({ title: status ?? 'normal', description: 'Primjer obavijesti.', status })
}
</script>

<template>
  <ToastProvider :toast-manager="toast">
    <NuxtRouteAnnouncer />
    <UiMovingIconBackground />

    <main class="playground">
      <section>
        <h1>došašće++ UI</h1>
        <p class="font-display sample">došašće++ čćđšž ČĆĐŠŽ</p>
        <p class="sample">Albert Sans: došašće++ čćđšž ČĆĐŠŽ <em>kurziv</em> <strong>podebljano</strong></p>
        <p class="sample"><code>Fira Code: došašće++ čćđšž ČĆĐŠŽ =&gt; != 0x1F</code></p>
      </section>

      <section>
        <h2>Boje</h2>
        <div class="swatches">
          <div v-for="c in colors" :key="c" class="swatch" :style="{ background: `var(--color-${c})` }">
            <span>{{ c }}</span>
          </div>
        </div>
      </section>

      <section>
        <h2>Gumbi</h2>
        <div v-for="size in sizes" :key="size" class="row">
          <UiButton v-for="v in variants" :key="v" :variant="v" :size="size">{{ v }}</UiButton>
        </div>
        <div class="row">
          <UiButton loading>Učitavanje</UiButton>
          <UiButton disabled>Onemogućeno</UiButton>
          <UiButton to="/" variant="outline">NuxtLink</UiButton>
        </div>
      </section>

      <section>
        <h2>Poveznice</h2>
        <p>
          <UiAnchor href="/">Interna poveznica</UiAnchor> ·
          <UiAnchor href="https://adventofcode.com">Vanjska poveznica</UiAnchor>
        </p>
      </section>

      <section>
        <h2>Separatori</h2>
        <div v-for="s in separators" :key="s" class="stack">
          <small>{{ s }}</small>
          <UiSeparator :variant="s" />
        </div>
      </section>

      <section>
        <h2>Accordion</h2>
        <UiAccordion>
          <UiAccordionItem value="a" title="Što je došašće++?">
            Božićno optimizacijsko natjecanje.
          </UiAccordionItem>
          <UiAccordionItem value="b" title="Tko se može prijaviti?">
            Svi. <UiAnchor href="https://example.com">Više informacija</UiAnchor>
          </UiAccordionItem>
        </UiAccordion>
      </section>

      <section>
        <h2>Marquee</h2>
        <UiMarquee>
          <NuxtImg v-for="l in logos" :key="l" :src="`/logos/${l}.png`" :alt="l" height="60" format="webp" class="logo" />
        </UiMarquee>
        <UiMarquee direction="right" duration="20s">
          <span v-for="n in 8" :key="n" class="chip">Stavka {{ n }}</span>
        </UiMarquee>
      </section>

      <section>
        <h2>Tabs</h2>
        <UiTabs v-model="tab" :tabs="tabs">
          <TabsContent v-for="t in tabs" :key="t.value" :value="t.value" class="panel">
            Sadržaj: {{ t.label }}
          </TabsContent>
        </UiTabs>
      </section>

      <section>
        <h2>Dropdown</h2>
        <div class="row">
        <UiDropdownMenu>
          <template #trigger>
            <UiButton variant="ghost" aria-label="Izbornik"><Menu aria-hidden="true" /></UiButton>
          </template>
          <UiDropdownMenuItem><Trophy aria-hidden="true" /> Rang lista</UiDropdownMenuItem>
          <UiDropdownMenuItem><Settings aria-hidden="true" /> Postavke</UiDropdownMenuItem>
        </UiDropdownMenu>
        </div>
      </section>

      <section>
        <h2>Toast</h2>
        <div class="row">
          <UiButton variant="secondary" @click="showToast()">normal</UiButton>
          <UiButton variant="secondary" @click="showToast('success')">success</UiButton>
          <UiButton variant="secondary" @click="showToast('error')">error</UiButton>
          <UiButton variant="secondary" @click="showToast('warning')">warning</UiButton>
          <UiButton variant="secondary" @click="showToast('info')">info</UiButton>
        </div>
      </section>

      <section>
        <h2>Spinner</h2>
        <UiSpinner label="Učitavanje" class="big-spinner" />
      </section>

      <section>
        <h2>Slika</h2>
        <NuxtPicture src="/images/santa-logo-full.png" alt="Djed Mraz" width="350" height="280" sizes="350px" :img-attrs="{ class: 'hero-img' }" />
      </section>
    </main>

    <UiToaster />
  </ToastProvider>
</template>

<style scoped>
.playground {
  display: grid;
  gap: var(--space-12);
  max-width: 64rem;
  margin: var(--space-8) auto;
  padding: var(--space-8);
  border: 2px solid var(--color-light-red);
  border-radius: var(--radius-lg);
  background: var(--color-bg);
}

section {
  display: grid;
  gap: var(--space-4);
}

h1 {
  font-size: var(--text-5xl);
  color: var(--color-red);
}

h2 {
  font-size: var(--text-3xl);
  color: var(--color-red);
}

.sample {
  font-size: var(--text-xl);
}

.swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
  gap: var(--space-2);
}

.swatch {
  display: flex;
  align-items: end;
  height: 5rem;
  padding: var(--space-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);

  span {
    padding: 0 var(--space-1);
    background: var(--color-surface);
    font-family: var(--font-mono);
    font-size: var(--text-xs);
  }
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
}

.stack {
  display: grid;
  gap: var(--space-1);
}

.logo {
  height: 60px;
  width: auto;
}

.chip {
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-full);
  background: var(--color-light-red);
}

.panel {
  padding-top: var(--space-4);
}

.big-spinner {
  font-size: 3rem;
  color: var(--color-red);
}

:deep(.hero-img) {
  border-radius: var(--radius-2xl);
}
</style>
