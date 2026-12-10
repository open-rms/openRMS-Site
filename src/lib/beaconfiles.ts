// The copied guide pages, bundled by Vite (kept apart from beacondocs.ts so Node can test that).
export const beaconFiles = import.meta.glob("/src/content/beacon/*.md", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
