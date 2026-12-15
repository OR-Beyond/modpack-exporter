<!--
  Segmented filter control: All / Added / Updated / Removed with counts.
-->
<script lang="ts">
  import { m } from '@shared/i18n/paraglide/messages.js';

  interface Props {
    total: number;
    added: number;
    updated: number;
    removed: number;
    value: 'all' | 'added' | 'updated' | 'removed';
    onChange: (v: 'all' | 'added' | 'updated' | 'removed') => void;
  }
  let { total, added, updated, removed, value, onChange }: Props = $props();

  const segments = $derived([
    { key: 'all' as const, label: m.mod_changes_summary_all(), count: total, dot: 'bg-muted-foreground' },
    { key: 'added' as const, label: m.mod_changes_summary_added(), count: added, dot: 'bg-success' },
    { key: 'updated' as const, label: m.mod_changes_summary_updated(), count: updated, dot: 'bg-warning-soft' },
    { key: 'removed' as const, label: m.mod_changes_summary_removed(), count: removed, dot: 'bg-danger' },
  ]);
</script>

<div class="flex items-center gap-1 p-1 rounded-lg bg-subtle border border-line/6" role="tablist" aria-label="Filter changes">
  {#each segments as seg (seg.key)}
    <button
      type="button"
      role="tab"
      aria-selected={value === seg.key}
      class="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors
        {value === seg.key ? 'bg-card text-foreground shadow-sm border border-line/6' : 'text-muted-foreground hover:text-foreground'}"
      onclick={() => onChange(seg.key)}
    >
      <span class="w-1.5 h-1.5 rounded-full {seg.dot}"></span>
      <span>{seg.label}</span>
      <span class="text-[10px] tabular-nums text-muted-foreground">{seg.count}</span>
    </button>
  {/each}
</div>
