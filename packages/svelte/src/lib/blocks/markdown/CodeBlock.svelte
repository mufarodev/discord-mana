<script module lang="ts">
  type HljsLike = {
    getLanguage(name: string): unknown;
    highlight(code: string, opts: { language: string; ignoreIllegals?: boolean }): { value: string };
  };

  let hljsInstance: HljsLike | null = null;
  let hljsLoadPromise: Promise<HljsLike | null> | null = null;

  const ALIASES: Record<string, string> = { "c#": "csharp", "c-sharp": "csharp", "c++": "cpp", "f#": "fsharp", jsx: "javascript", sh: "bash", zsh: "bash", shell: "bash", console: "bash", yml: "yaml", rs: "rust", kt: "kotlin", tf: "hcl", html: "xml", vue: "xml", svelte: "xml" };
  const FG: Record<number, string> = { 30: "#4f545c", 31: "#dc322f", 32: "#859900", 33: "#b58900", 34: "#268bd2", 35: "#d33682", 36: "#2aa198", 37: "#ffffff" };
  const BG: Record<number, string> = { 40: "#002b36", 41: "#cb4b16", 42: "#586e75", 43: "#657b83", 44: "#839496", 45: "#6c71c4", 46: "#93a1a1", 47: "#fdf6e3" };
  // eslint-disable-next-line no-control-regex
  const SGR = /\u001b\[([0-9;]*)m/g;

  export interface AnsiSpan { text: string; style: string }
  export function parseAnsi(code: string): AnsiSpan[] {
    const out: AnsiSpan[] = [];
    let style = new Map<string, string>();
    const css = () => [...style].map(([k, v]) => `${k}:${v}`).join(";");
    let last = 0;
    for (const m of code.matchAll(SGR)) {
      if (m.index! > last) out.push({ text: code.slice(last, m.index), style: css() });
      last = m.index! + m[0].length;
      for (const c of m[1]!.split(";").map(Number)) {
        if (c === 0 || Number.isNaN(c)) style = new Map();
        else if (c === 1) style.set("font-weight", "700");
        else if (c === 4) style.set("text-decoration", "underline");
        else if (FG[c]) style.set("color", FG[c]!);
        else if (BG[c]) style.set("background-color", BG[c]!);
      }
    }
    if (last < code.length) out.push({ text: code.slice(last), style: css() });
    return out;
  }

  export function normalizeLang(lang: string | null | undefined, hljs: { getLanguage(name: string): unknown } | null): string | undefined {
    const l = lang?.toLowerCase();
    if (!l || !/^[a-z0-9_+\-.#]+$/.test(l)) return undefined;
    const mapped = ALIASES[l] ?? l;
    if (!hljs) return mapped;
    return hljs.getLanguage(mapped) ? mapped : undefined;
  }
</script>

<script lang="ts">
  import Tooltip from "../../overlays/Tooltip.svelte";
  import { CheckmarkLargeIcon, CopyIcon } from "../../icons/generated.js";

  let { code, lang }: { code: string; lang?: string | null | undefined } = $props();

  let copied = $state(false);
  let hljs = $state<HljsLike | null>(hljsInstance);
  const trimmed = $derived(code.replace(/\n$/, ""));
  const isAnsi = $derived(lang?.toLowerCase() === "ansi");

  function loadHljs(): Promise<HljsLike | null> {
    if (hljsInstance) return Promise.resolve(hljsInstance);
    // highlight.js is an optional peer: if it isn't installed the block just renders unhighlighted.
    // Optional peer dependency (same as React): install `highlight.js` to enable syntax highlighting.
    // @ts-ignore -- types only exist when the optional peer is installed
    hljsLoadPromise ??= import("highlight.js/lib/common")
      .then((mod) => {
        hljsInstance = ((mod as { default?: HljsLike }).default ?? mod) as unknown as HljsLike;
        return hljsInstance;
      })
      .catch(() => null);
    return hljsLoadPromise;
  }

  $effect(() => {
    if (hljs || isAnsi || !lang || trimmed.length > 10_000) return;
    let active = true;
    void loadHljs().then((mod) => {
      if (active && mod) hljs = mod;
    });
    return () => {
      active = false;
    };
  });

  const language = $derived(normalizeLang(lang, hljs));
  const html = $derived(
    isAnsi || trimmed.length > 10_000 || !hljs || !language
      ? null
      : hljs.highlight(trimmed, { language, ignoreIllegals: true }).value,
  );
  const ansi = $derived(isAnsi ? parseAnsi(trimmed) : []);

  function copy() {
    void navigator.clipboard?.writeText(trimmed).then(() => {
      copied = true;
      setTimeout(() => (copied = false), 2000);
    });
  }
</script>

<pre><div class="codeContainer_ku1OHH"><div class="codeActions_ku1OHH"><Tooltip text={copied ? "Copied!" : "Copy"} position="top"><button type="button" class="cv-code-copy-btn" onclick={copy} aria-label={copied ? "Copied" : "Copy code"}>{#if copied}<CheckmarkLargeIcon size="xs" color="currentColor" />{:else}<CopyIcon size="xs" color="currentColor" />{/if}</button></Tooltip></div>{#if isAnsi}<code class="hljs">{#each ansi as s, i (i)}<span style={s.style}>{s.text}</span>{/each}</code>{:else if html != null}<code class="hljs language-{language}">{@html html}</code>{:else}<code class="hljs">{trimmed}</code>{/if}</div></pre>
