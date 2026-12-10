<script lang="ts">
  // Download links for the current Beacon release (BEACON_RELEASE in beacondocs.ts).
  import { BEACON_RELEASE as R } from "./beacondocs.ts";
  import * as Table from "./components/ui/table/index.ts";
</script>

<section aria-labelledby="downloads" class="mb-6">
  <h2 id="downloads" class="mt-0">Downloads: v{R.version}{R.prerelease ? " (pre-release)" : ""}</h2>
  <p class="text-sm">
    Only the headless <b>Linux x86_64</b> build has been tested on a real machine. The Windows x86_64 service has run in CI;
    the others are built but untested. Reports are welcome. Check each download against
    <a href={R.download("sha256sums.txt")}>sha256sums.txt</a>. All files and notes: <a href={R.url}>the release page</a>.
  </p>
  <Table.Root class="text-sm">
    <Table.Header><Table.Row><Table.Head>Build</Table.Head><Table.Head>System</Table.Head><Table.Head>File</Table.Head><Table.Head>Status</Table.Head></Table.Row></Table.Header>
    <Table.Body>
      {#each R.archives as a}
        <Table.Row>
          <Table.Cell>{a.kind}</Table.Cell>
          <Table.Cell>{a.os} {a.arch}</Table.Cell>
          <Table.Cell><a class="font-mono" href={R.download(a.file)}>{a.file}</a></Table.Cell>
          <Table.Cell>{a.status}</Table.Cell>
        </Table.Row>
      {/each}
    </Table.Body>
  </Table.Root>
  <p class="mt-3 text-sm">
    Installers: <a class="font-mono" href={R.download("install.sh")}>install.sh</a> (Linux) and
    <a class="font-mono" href={R.download("install.ps1")}>install.ps1</a> (Windows) install the newest release; add
    <code>--version</code> / <code>-Version</code> to pin one.
  </p>
  <pre>sudo sh install.sh --callsign N0CALL-10 --key-from-env ORMK_KEY
sudo sh install.sh --version {R.version} --callsign N0CALL-10 --key-from-env ORMK_KEY   # pinned
powershell -ExecutionPolicy Bypass -File install.ps1 -Callsign N0CALL-10 -KeyFile .\key.txt</pre>
</section>
