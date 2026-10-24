<!-- Post-sync summary popup — updated/added/removed mods and changed files. -->
<script lang="ts">
  import { m } from '@shared/i18n/paraglide/messages.js';
  import CheckCircle2 from '@lucide/svelte/icons/circle-check-big';
  import type { PullFileChange, PullModEntry, PullModUpdate } from '../../types';
  import Modal from '../base/Modal.svelte';
  import ModalHeader from '../base/ModalHeader.svelte';
  import ModalFooter from '../base/ModalFooter.svelte';
  import Button from '../base/Button.svelte';
  import ModIcon from '../common/ModIcon.svelte';
  import ModStatusBadge from '../common/ModStatusBadge.svelte';
  import Section from '../common/Section.svelte';
  import CollapsibleList from '../common/CollapsibleList.svelte';

  interface Props {
    addedMods: PullModEntry[];
    updatedMods: PullModUpdate[];
    removedMods: PullModEntry[];
    changedFiles: PullFileChange[];
    onDismiss: () => void;
  }

  let { addedMods, updatedMods, removedMods, changedFiles, onDismiss }: Props = $props();

  const FILE_TONE_CLASSES = {
    added: 'bg-success/10 text-success',
    removed: 'bg-danger/10 text-danger',
    modified: 'bg-warning-soft/10 text-warning-soft',
  } as const;

  // Summary line in header
  const parts = $derived.by(() => {
    const p: string[] = [];
    if (updatedMods.length > 0) p.push(`${updatedMods.length} updated`);
    if (addedMods.length > 0) p.push(`${addedMods.length} added`);
    if (removedMods.length > 0) p.push(`${removedMods.length} removed`);
    if (changedFiles.length > 0) p.push(`${changedFiles.length} file${changedFiles.length !== 1 ? 's' : ''} changed`);
    return p;
  });
</script>

<Modal open onClose={onDismiss} widthClass="w-[520px]">
  <ModalHeader onClose={onDismiss}>
    <div class="flex items-center gap-2.5">
      <CheckCircle2 size={16} class="text-success flex-shrink-0" />
      <div>
        <p class="text-foreground font-semibold text-[15px] leading-tight">{m.pullresultpopup_index_sync_complete()}</p>
        {#if parts.length > 0}
          <p class="text-xs mt-0.5 text-muted-foreground">{parts.join(' · ')}</p>
        {/if}
      </div>
    </div>
  </ModalHeader>

  <!-- Body -->
  <div class="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5">
    <!-- Updated mods -->
    <Section label="Updated" tone="warning" count={updatedMods.length}>
      <CollapsibleList items={updatedMods} getKey={mod => mod.slug}>
        {#snippet renderItem(mod: PullModUpdate)}
          <div class="flex items-center gap-3 min-w-0">
            <ModIcon iconUrl={mod.iconUrl} name={mod.name} size="lg" />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-foreground truncate leading-snug">{mod.name}</p>
              {#if mod.oldVersionNumber || mod.newVersionNumber}
                <p class="text-[11px] font-mono mt-0.5 truncate text-muted-foreground">
                  {mod.oldVersionNumber ?? '?'} → {mod.newVersionNumber ?? '?'}
                </p>
              {/if}
            </div>
            <ModStatusBadge status="updated" versionNumber={mod.newVersionNumber} oldVersionNumber={mod.oldVersionNumber} />
          </div>
        {/snippet}
      </CollapsibleList>
    </Section>

    <!-- Added mods -->
    <Section label="Added" tone="success" count={addedMods.length}>
      <CollapsibleList items={addedMods} getKey={mod => mod.slug}>
        {#snippet renderItem(mod: PullModEntry)}
          <div class="flex items-center gap-3 min-w-0">
            <ModIcon iconUrl={mod.iconUrl} name={mod.name} size="lg" />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-foreground truncate leading-snug">{mod.name}</p>
              {#if mod.versionNumber}
                <p class="text-[11px] font-mono mt-0.5 text-muted-foreground">v{mod.versionNumber}</p>
              {/if}
            </div>
            <ModStatusBadge status="added" />
          </div>
        {/snippet}
      </CollapsibleList>
    </Section>

    <!-- Removed mods -->
    <Section label="Removed" tone="danger" count={removedMods.length}>
      <CollapsibleList items={removedMods} getKey={mod => mod.slug}>
        {#snippet renderItem(mod: PullModEntry)}
          <div class="flex items-center gap-3 min-w-0 opacity-70">
            <ModIcon iconUrl={mod.iconUrl} name={mod.name} size="lg" dimmed />
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-foreground truncate leading-snug">{mod.name}</p>
              {#if mod.versionNumber}
                <p class="text-[11px] font-mono mt-0.5 text-muted-foreground">v{mod.versionNumber}</p>
              {/if}
            </div>
            <ModStatusBadge status="removed" />
          </div>
        {/snippet}
      </CollapsibleList>
    </Section>

    <!-- Changed files -->
    <Section label="Files" tone="neutral" count={changedFiles.length}>
      <CollapsibleList items={changedFiles} getKey={file => file.path}>
        {#snippet renderItem(file: PullFileChange)}
          <div class="flex items-center gap-2 min-w-0 py-0.5">
            <span
              class="text-[10px] font-semibold px-1.5 py-0.5 rounded flex-shrink-0 uppercase tracking-wide {FILE_TONE_CLASSES[
                file.status
              ]}"
            >
              {file.status}
            </span>
            <span class="text-xs font-mono truncate text-foreground/80" title={file.path}>
              {file.path}
            </span>
          </div>
        {/snippet}
      </CollapsibleList>
    </Section>
  </div>

  <!-- Footer -->
  <ModalFooter>
    <p class="text-xs text-muted-foreground mr-auto">
      Click anywhere outside or press "Got it" to dismiss
    </p>
    <Button variant="secondary" onclick={onDismiss}>{m.pullresultpopup_index_got_it()}</Button>
  </ModalFooter>
</Modal>
