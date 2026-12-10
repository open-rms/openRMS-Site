// Checks for the Beacon guide (pnpm check:beacon-docs): the renderer (src/lib/beacondocs.ts) on small
// cases, then every copied page rendered, with every guide link pointing at a page and a heading id
// that the rendered HTML really has. Needs Node 23.6+ (runs the .ts directly).
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { BEACON_PAGES, beaconPage, inline, renderBeaconDoc } from "../src/lib/beacondocs.ts";

assert.equal(inline("**a `b<c>` d**"), "<strong>a <code>b&lt;c&gt;</code> d</strong>");
assert.equal(inline("<b>x</b> & `**not bold**`"), "&lt;b&gt;x&lt;/b&gt; &amp; <code>**not bold**</code>");
assert.equal(inline("[I](install.md#the-key) [O](README.md) [R](packaging/x.md) [W](https://e.org/a?b=1&c=2)"),
  '<a href="/beacon/install#the-key">I</a> <a href="/beacon">O</a> R <a href="https://e.org/a?b=1&amp;c=2" rel="noopener">W</a>');
assert.ok(!inline("[x](javascript:alert(1))").includes("<a"), "a javascript: link must not become a link");
assert.equal(renderBeaconDoc("## `[beacon]`: what is sent\n## Same\n## Same"),
  '<h2 id="beacon-what-is-sent"><code>[beacon]</code>: what is sent</h2>\n<h2 id="same">Same</h2>\n<h2 id="same-1">Same</h2>');
assert.equal(renderBeaconDoc("- one\n  wrapped\n- two\n\n1. a\n2. b"), "<ul><li>one wrapped</li><li>two</li></ul>\n<ol><li>a</li><li>b</li></ol>");
assert.equal(renderBeaconDoc("| | |\n|---|---|\n| `+` | added |"), "<table><tbody><tr><td><code>+</code></td><td>added</td></tr></tbody></table>");
assert.equal(renderBeaconDoc("```toml\n# not a heading <x>\n```\ntext\nmore"), '<pre><code class="language-toml"># not a heading &lt;x&gt;</code></pre>\n<p>text more</p>');

const dir = new URL("../src/content/beacon/", import.meta.url);
const files = Object.fromEntries(readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => [`/src/content/beacon/${f}`, readFileSync(new URL(f, dir), "utf8")]));
const html = Object.fromEntries(BEACON_PAGES.map((p) => [p.slug, beaconPage(p.slug, files)?.html]));
for (const p of BEACON_PAGES) assert.ok(html[p.slug], `page ${p.file} missing`);
let links = 0, bad = 0;
for (const p of BEACON_PAGES) {
  for (const [, href] of html[p.slug].matchAll(/href="(\/beacon[^"]*|#[^"]*)"/g)) {
    links++;
    const [path, id] = href.startsWith("#") ? [p.slug, href.slice(1)] : [href.replace(/^\/beacon\/?/, "").split("#")[0], href.split("#")[1]];
    const target = html[path];
    if (target === undefined || (id && !target.includes(` id="${id}"`))) { console.log(`BROKEN ${p.file}: ${href}`); bad++; }
  }
  assert.ok(!/<(script|iframe|img|style)\b/i.test(html[p.slug]), `${p.file}: unexpected raw tag`);
}
console.log(`renderer ok; ${BEACON_PAGES.length} pages, ${links} guide links, ${bad} broken`);
process.exit(bad ? 1 : 0);
