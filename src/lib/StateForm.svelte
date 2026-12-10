<script lang="ts">
  // Declare a gateway down for repair or off the air (PUT /me/gateways/{id}/state), or clear it.
  import { api, DECLARED_LABEL, declaredNow, declaredUntil, type Declared, type Gateway } from "./api.ts";
  import { Button } from "./components/ui/button/index.ts";
  import { Input } from "./components/ui/input/index.ts";
  import { Label } from "./components/ui/label/index.ts";
  import { NativeSelect } from "./components/ui/native-select/index.ts";
  import * as Card from "./components/ui/card/index.ts";

  let { gateway, onsaved, oncancel }: { gateway: Gateway; onsaved: (msg: string) => void; oncancel: () => void } = $props();
  const current = $derived(declaredNow(gateway));
  let kind = $state<Declared["state"]>("maintenance");
  let note = $state("");
  let until = $state(""); // datetime-local, the browser's time zone
  let err = $state("");
  // datetime-local wants local "YYYY-MM-DDTHH:MM".
  const local = (ms: number) => new Date(ms - new Date(ms).getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  const min = local(Date.now() + 60_000), max = local(Date.now() + 30 * 86_400_000);

  async function save(e: SubmitEvent) {
    e.preventDefault();
    err = "";
    try {
      await api.setGatewayState(gateway.id, { state: kind, note: note.trim(), ...(until ? { until: new Date(until).toISOString() } : {}) });
      onsaved(`${gateway.callsign} marked ${DECLARED_LABEL[kind].toLowerCase()}. It clears at the end time, or when you mark it back on the air.`);
    } catch (x) {
      err = (x as Error).message;
    }
  }
  async function clear() {
    err = "";
    try {
      await api.clearGatewayState(gateway.id);
      onsaved(`${gateway.callsign} is back on the air.`);
    } catch (x) {
      err = (x as Error).message;
    }
  }
</script>

<Card.Root>
  <Card.Header>
    <Card.Title><h2 class="m-0">Mark {gateway.callsign} down</h2></Card.Title>
    <Card.Description>
      While marked, the gateway shows the note on its page and is left out of the Winlink-compatible feed, so Pat users don't dial it
      (for a Winlink listing, once your callsign is verified).
      It clears itself at the end time (default 72 hours, at most 30 days).
      Gateway software can do this too: see <a href="/beacon/declared-state">openRMS Beacon</a> (preview).
      {#if current}Now: <b>{DECLARED_LABEL[current.state]}</b> {declaredUntil(current)}.{/if}
    </Card.Description>
  </Card.Header>
  <Card.Content>
    <form class="grid max-w-md gap-3" onsubmit={save}>
      <div class="grid gap-1.5">
        <Label for="ds">State</Label>
        <NativeSelect id="ds" bind:value={kind}>
          <option value="maintenance">{DECLARED_LABEL.maintenance}</option><option value="offline">{DECLARED_LABEL.offline}</option>
        </NativeSelect>
      </div>
      <div class="grid gap-1.5"><Label for="dn">Note (optional)</Label><Input id="dn" maxlength={200} placeholder="PA replacement" bind:value={note} /></div>
      <div class="grid gap-1.5">
        <Label for="du">Until (optional, your time zone)</Label>
        <Input id="du" type="datetime-local" {min} {max} bind:value={until} />
      </div>
      {#if err}<p class="text-destructive m-0 text-sm" role="alert">{err}</p>{/if}
      <div class="flex flex-wrap gap-2">
        <Button type="submit">Mark down</Button>
        {#if current}<Button type="button" variant="outline" onclick={clear}>Back on the air</Button>{/if}
        <Button type="button" variant="ghost" onclick={oncancel}>Cancel</Button>
      </div>
    </form>
  </Card.Content>
</Card.Root>
