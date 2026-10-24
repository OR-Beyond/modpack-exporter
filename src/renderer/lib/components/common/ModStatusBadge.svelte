<!--
  Per-mod status pill (added / updated / removed).
  Shared by the activity feed, push preview and pull result popup.
-->
<script lang="ts">
  import Badge from '../base/Badge.svelte';
  import { m } from '@shared/i18n/paraglide/messages.js';

  export type ModStatus = 'added' | 'updated' | 'removed';

  interface Props {
    status: ModStatus;
    /** Shown as "old → new" when status is updated and versions differ. */
    versionNumber?: string | null;
    oldVersionNumber?: string | null;
  }

  let { status, versionNumber, oldVersionNumber }: Props = $props();
</script>

{#if status === 'added'}
  <Badge tone="success">{m.mod_status_added()}</Badge>
{:else if status === 'removed'}
  <Badge tone="danger">{m.mod_status_removed()}</Badge>
{:else if oldVersionNumber && versionNumber && oldVersionNumber !== versionNumber}
  <span class="text-xs text-muted-foreground flex-shrink-0">
    {oldVersionNumber} → {versionNumber}
  </span>
{:else}
  <Badge tone="warning">{m.mod_status_updated()}</Badge>
{/if}
