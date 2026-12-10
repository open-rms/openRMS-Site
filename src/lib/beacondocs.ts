// openRMS Beacon user guide, copied unedited from the Beacon repo (src/content/beacon/SOURCE;
// refresh with `pnpm sync:beacon-docs`). Rendered by a small Markdown renderer covering what these
// docs use: headings, paragraphs, lists (wrapped lines indented), fenced code, tables, `code`,
// **bold** and [links](x). Everything is escaped first, so raw HTML is shown as text. Heading ids
// follow GitHub's rule so the docs' own anchors work; links to guide pages go to /beacon/….
// shortcut: not a full CommonMark parser (no nesting, blockquotes, images or italics); if the docs
// start using those, switch to a library such as marked.

/** Page order and slugs; "" is the overview (README.md). */
export const BEACON_PAGES = [
  { slug: "", file: "README.md", title: "Overview" },
  { slug: "install", file: "install.md", title: "Install" },
  { slug: "configuration", file: "configuration.md", title: "Configuration" },
  { slug: "channels", file: "channels.md", title: "Channels and sync" },
  { slug: "declared-state", file: "declared-state.md", title: "Declaring the gateway down" },
  { slug: "tray-tui-gui", file: "tray-tui-gui.md", title: "Tray, terminal view and window" },
  { slug: "troubleshooting", file: "troubleshooting.md", title: "Troubleshooting" },
] as const;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** GitHub's heading id: lowercase, punctuation dropped (except - and _), spaces to hyphens. */
export function slugify(text: string): string {
  return text.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s/g, "-");
}

/** A guide link ("channels.md#x", "README.md") as a Site path, or null when it isn't one. */
export function guideHref(href: string): string | null {
  if (/^https?:|^mailto:|^\/|^#/i.test(href)) return href; // absolute, site-relative or same-page: as is
  const m = /^([\w-]+)\.md(#.*)?$/.exec(href);
  const page = m && BEACON_PAGES.find((p) => p.file === `${m[1]}.md`);
  if (!page) return null; // e.g. a repo path: not published, shown as text
  return `/beacon${page.slug ? `/${page.slug}` : ""}${m[2] ?? ""}`;
}

/** Inline Markdown: code spans first (their contents stay literal), then links and bold, on escaped text. */
export function inline(src: string): string {
  const codes: string[] = [];
  let s = src.replace(/`([^`]+)`/g, (_, c: string) => `\u0000${codes.push(`<code>${esc(c)}</code>`) - 1}\u0000`);
  s = esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text: string, rawHref: string) => {
      const href = guideHref(rawHref.replace(/&amp;/g, "&"));
      return href ? `<a href="${esc(href)}"${/^https?:/i.test(href) ? ' rel="noopener"' : ""}>${text}</a>` : text;
    })
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  return s.replace(/\u0000(\d+)\u0000/g, (_, i: string) => codes[Number(i)]!);
}

const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|"));

export function renderBeaconDoc(md: string): string {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  const seen = new Map<string, number>();
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) { i++; continue; }
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const body: string[] = [];
      for (i++; i < lines.length && !lines[i]!.startsWith("```"); i++) body.push(lines[i]!);
      i++; // closing fence
      out.push(`<pre><code${lang ? ` class="language-${esc(lang)}"` : ""}>${esc(body.join("\n"))}</code></pre>`);
      continue;
    }
    const h = /^(#{1,6}) (.*)$/.exec(line);
    if (h) {
      const text = h[2]!.trim();
      const base = slugify(text.replace(/`/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\*\*/g, ""));
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      out.push(`<h${h[1]!.length} id="${esc(n ? `${base}-${n}` : base)}">${inline(text)}</h${h[1]!.length}>`);
      i++;
      continue;
    }
    if (line.startsWith("|") && /^\|?\s*:?-{3,}/.test(lines[i + 1] ?? "")) {
      const head = cells(line);
      const rows: string[][] = [];
      for (i += 2; i < lines.length && lines[i]!.startsWith("|"); i++) rows.push(cells(lines[i]!));
      const th = head.some(Boolean) ? `<thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead>` : "";
      out.push(`<table>${th}<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
      continue;
    }
    const item = /^(-|\d+\.) /;
    if (item.test(line)) {
      const tag = line.startsWith("-") ? "ul" : "ol";
      const items: string[] = [];
      while (i < lines.length && (item.test(lines[i]!) || (/^ {2,}\S/.test(lines[i]!) && items.length))) {
        const l = lines[i]!;
        if (item.test(l)) items.push(l.replace(item, ""));
        else items[items.length - 1] += " " + l.trim();
        i++;
      }
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</${tag}>`);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i]!.trim() && !/^(```|#{1,6} |\||(-|\d+\.) )/.test(lines[i]!)) para.push(lines[i++]!.trim());
    out.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return out.join("\n");
}

/** A page by slug, rendered; `files` maps "/src/content/beacon/<file>" to Markdown (beaconfiles.ts). */
export function beaconPage(slug: string, files: Record<string, string>) {
  const page = BEACON_PAGES.find((p) => p.slug === slug);
  if (!page) return null;
  const md = files[`/src/content/beacon/${page.file}`];
  return md == null ? null : { ...page, html: renderBeaconDoc(md) };
}

/** The published Beacon release the guide links (GitHub release assets). */
const V = "0.2.1";
const DL = `https://github.com/open-rms/openRMS-Beacon/releases/download/v${V}`;
export const BEACON_RELEASE = {
  version: V,
  prerelease: true,
  url: `https://github.com/open-rms/openRMS-Beacon/releases/tag/v${V}`,
  // status as shown: only builds run on a real machine for this release count as "tested".
  archives: [
    { kind: "Headless", os: "Linux", arch: "x86_64", file: `openrms-beacon-${V}-linux-x86_64.tar.gz`, status: "tested" },
    { kind: "Headless", os: "Linux", arch: "aarch64", file: `openrms-beacon-${V}-linux-aarch64.tar.gz`, status: "built, untested" },
    { kind: "Headless", os: "Linux", arch: "armv7", file: `openrms-beacon-${V}-linux-armv7.tar.gz`, status: "built, untested" },
    { kind: "Headless", os: "Linux", arch: "armv6", file: `openrms-beacon-${V}-linux-armv6.tar.gz`, status: "built, untested" },
    { kind: "Headless", os: "Linux", arch: "riscv64", file: `openrms-beacon-${V}-linux-riscv64.tar.gz`, status: "built, untested" },
    { kind: "Headless", os: "Windows", arch: "x86_64", file: `openrms-beacon-${V}-windows-x86_64.zip`, status: "built; service tested in CI, not yet on a real machine" },
    { kind: "Headless", os: "Windows", arch: "aarch64", file: `openrms-beacon-${V}-windows-aarch64.zip`, status: "built, untested" },
    { kind: "Desktop", os: "Linux", arch: "x86_64", file: `openrms-beacon-gui-${V}-linux-x86_64.tar.gz`, status: "built, untested" },
    { kind: "Desktop", os: "Windows", arch: "x86_64", file: `openrms-beacon-gui-${V}-windows-x86_64.zip`, status: "built, untested" },
  ],
  extras: ["install.sh", "install.ps1", "sha256sums.txt"],
  download: (file: string) => `${DL}/${file}`,
} as const;
