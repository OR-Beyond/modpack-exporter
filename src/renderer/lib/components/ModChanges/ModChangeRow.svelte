<!--
  Single row in a mod-changes list. Fixed ~48px height, icon, name, file name,
  version transition, text status chip. Presentation only.
-->
<script lang="ts">
  import ModIcon from '../common/ModIcon.svelte';
  import { m } from '@shared/i18n/paraglide/messages.js';

  interface Props {
    name: string;
    iconUrl: string | null;
    status: 'added' | 'updated' | 'removed';
    version?: string | null;
    oldVersion?: string | null;
    fileName?: string | null;
  }
  let { name, iconUrl, status, version = null, oldVersion = null, fileName = null }: Props = $props();

  const statusLabel = $derived(
    status === 'added'
      ? m.mod_changes_status_added()
      : status === 'removed'
        ? m.mod_changes_status_removed()
        : m.mod_changes_status_updated(),
  );

  const statusClass = $derived(
    status === 'added'
      ? 'bg-success/10 text-success border-success/25'
      : status === 'removed'
        ? 'bg-danger/10 text-danger border-danger/25'
        : 'bg-warning-soft/10 text-warning-soft border-warning-soft/25',
  );
</script>

<div
  class="flex items-center gap-3 h-12 px-2 rounded-md hover:bg-line/10 focus-within:ring-1 focus-within:ring-primary/40 transition-colors"
  title={name + (fileName ? ` (${fileName})` : '')}
>
  <ModIcon {iconUrl} {name} size="sm" />
  <div class="min-w-0 flex-1">
    <div class="text-sm font-medium text-foreground truncate">{name}</div>
    {#if fileName}
      <div class="text-[11px] text-muted-foreground truncate">{fileName}</div>
    {/if}
  </div>
  {#if version}
    <span class="text-xs font-mono flex-shrink-0 text-muted-foreground">
      {#if oldVersion && oldVersion !== version}{oldVersion} → {/if}{version}
    </span>
  {/if}
  <span class="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded border flex-shrink-0 {statusClass}">
    {statusLabel}
  </span>
</div>
