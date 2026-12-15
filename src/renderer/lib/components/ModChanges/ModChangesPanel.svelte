<!--
  Shared mod-changes panel: summary filter, optional search, grouped list.
  Reusable by PushModal, ExportModal (and later the pull popup).
-->
<script lang="ts">
  import ModChangeRow from './ModChangeRow.svelte';
  import ModChangesSummary from './ModChangesSummary.svelte';
  import ModChangesGroup from './ModChangesGroup.svelte';
  import { m } from '@shared/i18n/paraglide/messages.js';

  interface Item {
    name: string;
    iconUrl: string | null;
    status: 'added' | 'updated' | 'removed';
    version?: string | null;
    oldVersion?: string | null;
    fileName?: string | null;
  }
  interface Props {
    items: Item[];
    variant?: 'pull' | 'push' | 'export';
    onConfirm?: () => void;
    onClose?: () => void;
  }
  let { items, variant = 'pull', onConfirm, onClose }: Props = $props();

  let filter = $state<'all' | 'added' | 'updated' | 'removed'>('all');
  let search = $state('');
  let expandedAdded = $state(true);
  let expandedUpdated = $state(true);
  let expandedRemoved = $state(true);

  const added = $derived(items.filter(i => i.status === 'added'));
  const updated = $derived(items.filter(i => i.status === 'updated'));
  const removed = $derived(items.filter(i => i.status === 'removed'));

  function norm(s: string): string {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  const filtered = $derived.by(() => {
    const q = norm(search.trim());
    const base = filter === 'all' ? items : items.filter(i => i.status === filter);
    if (!q) return base;
    return base.filter(i => norm(i.name).includes(q) || (i.fileName ? norm(i.fileName).includes(q) : false));
  });

  const filteredAdded = $derived(filtered.filter(i => i.status === 'added'));
  const filteredUpdated = $derived(filtered.filter(i => i.status === 'updated'));
  const filteredRemoved = $derived(filtered.filter(i => i.status === 'removed'));
  const showSearch = $derived(items.length > 8);

  const groupOrder: ('added' | 'updated' | 'removed')[] = ['added', 'updated', 'removed'];
</script>

<div class="flex flex-col gap-3">
  <ModChangesSummary
    total={items.length}
    added={added.length}
    updated={updated.length}
    removed={removed.length}
    value={filter}
    onChange={(v) => (filter = v)}
  />

  {#if showSearch}
    <input
      type="search"
      placeholder={m.mod_changes_search_placeholder()}
      bind:value={search}
      class="w-full rounded-md border border-line bg-card px-3 py-1.5 text-sm text-foreground transition-colors focus:outline-none focus:ring-1 focus:ring-primary/40"
      aria-label={m.mod_changes_search_placeholder()}
    />
  {/if}

  <div class="max-h-72 overflow-auto rounded-lg border border-line/6 bg-subtle" style="content-visibility: auto; contain-intrinsic-size: 200px;">
    {#if items.length === 0}
      <div class="p-4 text-xs text-muted-foreground text-center">{m.mod_changes_empty()}</div>
    {:else if filtered.length === 0}
      <div class="p-4 text-xs text-muted-foreground text-center">{m.mod_changes_no_matches()}</div>
    {:else}
      <div class="flex flex-col">
        {#if (filter === 'all' || filter === 'added') && filteredAdded.length > 0}
          <ModChangesGroup
            title={m.mod_changes_group_added()}
            count={filteredAdded.length}
            dotClass="bg-success"
            expanded={expandedAdded}
            onToggle={() => (expandedAdded = !expandedAdded)}
          >
            {#each filteredAdded as item (item.name + item.status)}
              <ModChangeRow {...item} />
            {/each}
          </ModChangesGroup>
        {/if}
        {#if (filter === 'all' || filter === 'updated') && filteredUpdated.length > 0}
          <ModChangesGroup
            title={m.mod_changes_group_updated()}
            count={filteredUpdated.length}
            dotClass="bg-warning-soft"
            expanded={expandedUpdated}
            onToggle={() => (expandedUpdated = !expandedUpdated)}
          >
            {#each filteredUpdated as item (item.name + item.status)}
              <ModChangeRow {...item} />
            {/each}
          </ModChangesGroup>
        {/if}
        {#if (filter === 'all' || filter === 'removed') && filteredRemoved.length > 0}
          <ModChangesGroup
            title={m.mod_changes_group_removed()}
            count={filteredRemoved.length}
            dotClass="bg-danger"
            expanded={expandedRemoved}
            onToggle={() => (expandedRemoved = !expandedRemoved)}
          >
            {#each filteredRemoved as item (item.name + item.status)}
              <ModChangeRow {...item} />
            {/each}
          </ModChangesGroup>
        {/if}
      </div>
    {/if}
  </div>

  {#if onClose || (onConfirm && variant !== 'pull')}
    <div class="flex justify-end gap-2">
      {#if onClose}<button onclick={onClose} class="px-3 py-1 text-xs text-muted-foreground hover:text-foreground">{m.mod_changes_close_button()}</button>{/if}
      {#if onConfirm && variant !== 'pull'}<button onclick={onConfirm} class="px-3 py-1 text-xs text-primary hover:opacity-80">{m.mod_changes_confirm_button()}</button>{/if}
    </div>
  {/if}
</div>
