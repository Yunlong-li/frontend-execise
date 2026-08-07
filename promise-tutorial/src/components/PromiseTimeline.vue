<template>
  <div class="promise-timeline" v-if="entries.length > 0">
    <div class="timeline-row" v-for="entry in entries" :key="entry.label">
      <span class="timeline-label">{{ entry.label }}</span>
      <div class="timeline-bar">
        <div
          class="timeline-bar-inner"
          :class="entry.status"
          :style="{ width: entry.progress + '%' }"
        />
      </div>
      <span class="timeline-result" :class="entry.status">
        {{ entry.statusText }}
      </span>
    </div>
    <div class="timeline-legend">
      <span><span class="dot pending"></span> Pending</span>
      <span><span class="dot fulfilled"></span> Fulfilled</span>
      <span><span class="dot rejected"></span> Rejected</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface TimelineEntry {
  label: string
  status: 'pending' | 'fulfilled' | 'rejected'
  /** 进度 0-100（pending 时使用） */
  progress?: number
  statusText?: string
}

const props = withDefaults(defineProps<{
  entries: TimelineEntry[]
}>(), {
  entries: () => [],
})

const entries = computed(() => props.entries)
</script>

<style scoped>
.timeline-legend {
  display: flex;
  gap: 20px;
  margin-top: 12px;
  font-size: 0.75rem;
  color: var(--color-text-muted);
}

.timeline-legend span {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.dot.pending {
  background: var(--color-pending);
}

.dot.fulfilled {
  background: var(--color-success);
}

.dot.rejected {
  background: var(--color-error);
}
</style>
