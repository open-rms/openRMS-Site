<script lang="ts">
  // The sysop's declared state: label in the badge (not colour alone), end time, who, and the note as plain text.
  import { DECLARED_LABEL, declaredNow, declaredUntil, type Gateway } from "./api.ts";
  import { Badge } from "./components/ui/badge/index.ts";
  let { gateway, class: cls = "" }: { gateway: Pick<Gateway, "declared">; class?: string } = $props();
  const d = $derived(declaredNow(gateway));
</script>

{#if d}
  <div class={cls || "text-xs"} title="The sysop says this gateway is off the air until then.">
    <Badge variant="destructive">{DECLARED_LABEL[d.state]}</Badge>
    <span class="text-muted-foreground">{declaredUntil(d)}</span>{#if d.note}<div>{d.note}</div>{/if}
  </div>
{/if}
