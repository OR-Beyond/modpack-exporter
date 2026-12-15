<!--
  Collapsible group of mod changes with a sticky header.
-->
<script lang="ts">
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';

  interface Props {
    title: string;
    count: number;
    dotClass: string;
    expanded: boolean;
    onToggle: () => void;
    children?: any;
  }
  let { title, count, dotClass, expanded, onToggle, children }: Props = $props();
</script>

<div class="flex flex-col">
  <button
    type="button"
    class="sticky top-0 z-10 flex items-center gap-2 px-2 py-1.5 bg-card/95 backdrop-blur border-b border-line/6 text-left"
    onclick={onToggle}
    aria-expanded={expanded}
  >
    {#if expanded}
      <ChevronDown size={12} class="text-muted-foreground" />
    {:else}
      <ChevronRight size={12} class="text-muted-foreground" />
    {/if}
    <span class="w-1.5 h-1.5 rounded-full {dotClass}"></span>
    <span class="text-xs font-semibold text-foreground">{title}</span>
    <span class="text-xs text-muted-foreground">({count})</span>
  </button>
  {#if expanded}
    <div class="flex flex-col">
      {@render children?.()}
    </div>
  {/if}
</div>
