import { useEffect, useMemo, useState } from "react";
import { CheckmarkLargeIcon, CopyIcon, Tooltip } from "@mana/react";

type HljsLike = {
  getLanguage(name: string): unknown;
  highlight(code: string, opts: { language: string; ignoreIllegals?: boolean }): { value: string };
};

let hljsInstance: HljsLike | null = null;
let hljsLoadPromise: Promise<HljsLike | null> | null = null;

function loadHljs(): Promise<HljsLike | null> {
  if (hljsInstance) return Promise.resolve(hljsInstance);
  hljsLoadPromise ??= import("highlight.js/lib/common")
    .then((mod) => {
      hljsInstance = (mod.default ?? mod) as HljsLike;
      return hljsInstance;
    })
    .catch(() => null);
  return hljsLoadPromise;
}

const ALIASES: Record<string, string> = { "c#": "csharp", "c-sharp": "csharp", "c++": "cpp", "f#": "fsharp", jsx: "javascript", sh: "bash", zsh: "bash", shell: "bash", console: "bash", yml: "yaml", rs: "rust", kt: "kotlin", tf: "hcl", html: "xml", vue: "xml", svelte: "xml" };
const normalizeLang = (lang?: string | null, hljs?: HljsLike | null) => {
  const l = lang?.toLowerCase();
  if (!l || !/^[a-z0-9_+\-.#]+$/.test(l)) return undefined;
  const mapped = ALIASES[l] ?? l;
  if (!hljs) return mapped;
  return hljs.getLanguage(mapped) ? mapped : undefined;
};

const FG: Record<number, string> = { 30: "#4f545c", 31: "#dc322f", 32: "#859900", 33: "#b58900", 34: "#268bd2", 35: "#d33682", 36: "#2aa198", 37: "#ffffff" };
const BG: Record<number, string> = { 40: "#002b36", 41: "#cb4b16", 42: "#586e75", 43: "#657b83", 44: "#839496", 45: "#6c71c4", 46: "#93a1a1", 47: "#fdf6e3" };
// eslint-disable-next-line no-control-regex
const SGR = /\u001b\[([0-9;]*)m/g;
function AnsiCode({ code }: { code: string }) {
  const spans = useMemo(() => {
    const out: { text: string; style: React.CSSProperties }[] = [];
    let style: React.CSSProperties = {};
    let last = 0;
    for (const m of code.matchAll(SGR)) {
      if (m.index! > last) out.push({ text: code.slice(last, m.index), style });
      last = m.index! + m[0].length;
      for (const c of m[1].split(";").map(Number)) {
        if (c === 0 || Number.isNaN(c)) style = {};
        else if (c === 1) style = { ...style, fontWeight: 700 };
        else if (c === 4) style = { ...style, textDecoration: "underline" };
        else if (FG[c]) style = { ...style, color: FG[c] };
        else if (BG[c]) style = { ...style, backgroundColor: BG[c] };
      }
    }
    if (last < code.length) out.push({ text: code.slice(last), style });
    return out;
  }, [code]);
  return <code className="hljs">{spans.map((s, i) => <span key={i} style={s.style}>{s.text}</span>)}</code>;
}

export function CodeBlock({ code, lang }: { code: string; lang?: string | null }) {
  const [copied, setCopied] = useState(false);
  const [hljs, setHljs] = useState<HljsLike | null>(() => hljsInstance);
  const trimmed = code.replace(/\n$/, "");
  const isAnsi = lang?.toLowerCase() === "ansi";
  useEffect(() => {
    if (hljs || isAnsi || !lang || trimmed.length > 10_000) return;
    let active = true;
    void loadHljs().then((mod) => {
      if (active && mod) setHljs(mod);
    });
    return () => { active = false; };
  }, [hljs, isAnsi, lang, trimmed.length]);
  const language = normalizeLang(lang, hljs);
  const html = useMemo(() => {
    if (isAnsi || trimmed.length > 10_000 || !hljs || !language) return null;
    return hljs.highlight(trimmed, { language, ignoreIllegals: true }).value;
  }, [trimmed, isAnsi, hljs, language]);
  const copy = () => {
    void navigator.clipboard?.writeText(trimmed).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <pre>
      <div className="codeContainer_ku1OHH">
        <div className="codeActions_ku1OHH">
          <Tooltip text={copied ? "Copied!" : "Copy"} position="top">
            <button
              type="button"
              className="cv-code-copy-btn"
              onClick={copy}
              aria-label={copied ? "Copied" : "Copy code"}
            >
              {copied ? <CheckmarkLargeIcon size="xs" color="currentColor" /> : <CopyIcon size="xs" color="currentColor" />}
            </button>
          </Tooltip>
        </div>
        {lang?.toLowerCase() === "ansi" ? (
          <AnsiCode code={trimmed} />
        ) : html != null ? (
          <code className={`hljs language-${language}`} dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <code className="hljs">{trimmed}</code>
        )}
      </div>
    </pre>
  );
}
