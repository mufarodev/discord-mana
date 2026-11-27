import { Fragment, useState, type ReactNode } from "react";
import {
  ArrowSmallDownIcon, ArrowSmallUpIcon, BaseRadioGroup, Button, Checkbox, HiddenVisually, IconButton, InlineNotice,
  ProgressBar, Select, Text, TextArea, TextInput, XSmallIcon,
} from "@mana/react";
import "./css/native-surveys.css";

type Choice = { id: number; text: string; exclusive?: boolean; allowText?: boolean; textMaxLength?: number };
type Q =
  | { kind: "single" | "dropdown"; choices: Choice[] }
  | { kind: "multi"; choices: Choice[]; min?: number; max?: number }
  | { kind: "rank"; choices: Choice[]; top?: number }
  | { kind: "matrix"; rows: Choice[]; scale: Choice[] }
  | { kind: "scale"; min: number; max: number; minLabel: string; maxLabel: string }
  | { kind: "text"; multiline: boolean; maxLength: number }
  | { kind: "info" };
type Question = { id: number; text: string; required: boolean; body: Q };
type Page =
  | { type: "question"; question: Question }
  | { type: "conjoint"; text: string; features: { label: string; currency: string }[]; concepts: { label: string; levels: { text: string; price?: number; image?: string; alt?: string }[] }[] }
  | { type: "maxdiff"; text: string; most: string; least: string; items: Choice[]; anchor: string };

const c = (id: number, text: string, extra: Partial<Choice> = {}): Choice => ({ id, text, ...extra });
const q = (text: string, body: Q, required = true): Page => ({ type: "question", question: { id: 11, text, required, body } });
const avatar = (hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" rx="32" fill="hsl(${hue} 70% 55%)"/><circle cx="32" cy="26" r="10" fill="#fff" opacity=".9"/><rect x="14" y="40" width="36" height="18" rx="9" fill="#fff" opacity=".9"/></svg>`)}`;

const FIXTURES: { id: string; name: string; page: Page }[] = [
  { id: "single-choice", name: "Single choice", page: q("Which game do you play most on Discord?", { kind: "single", choices: [c(14, "Minecraft"), c(12, "Fortnite"), c(15, "Valorant"), c(13, "League of Legends")] }) },
  { id: "dropdown", name: "Dropdown", page: q("Where do you live?", { kind: "dropdown", choices: ["Brazil", "Canada", "Germany", "India", "Japan", "United States"].map((n, i) => c(21 + i, n)) }) },
  { id: "multi-choice", name: "Multiple choice (1 to 3, with an exclusive choice)", page: q("Which of these have you used in the last month?", { kind: "multi", min: 1, max: 3, choices: [c(33, "Voice channels"), c(31, "Stage channels"), c(34, "Screen share"), c(32, "Activities"), c(36, "None of these", { exclusive: true })] }) },
  { id: "choice-other", name: "Multiple choice with “Other” text", page: q("How did you hear about Discord?", { kind: "multi", choices: [c(41, "A friend"), c(44, "Other", { allowText: true, textMaxLength: 80 }), c(42, "A game"), c(43, "Social media")] }) },
  { id: "rank", name: "Rank (top 3 of 5)", page: q("Rank the three things you’d most like us to improve.", { kind: "rank", top: 3, choices: [c(53, "Voice quality"), c(51, "Notifications"), c(55, "Search"), c(52, "Server discovery"), c(54, "Mobile app speed")] }) },
  { id: "matrix", name: "Matrix", page: q("How satisfied are you with each of these?", { kind: "matrix", rows: [c(61, "Text chat"), c(62, "Voice chat"), c(63, "Video calls"), c(64, "Screen share")], scale: [c(81, "Very dissatisfied"), c(82, "Dissatisfied"), c(83, "Neutral"), c(84, "Satisfied"), c(85, "Very satisfied")] }) },
  { id: "scale", name: "Scale (1 to 5)", page: q("How easy was it to find what you were looking for?", { kind: "scale", min: 1, max: 5, minLabel: "Very hard", maxLabel: "Very easy" }) },
  { id: "nps", name: "NPS (0 to 10)", page: q("How likely are you to recommend Discord to a friend?", { kind: "scale", min: 0, max: 10, minLabel: "Not at all likely", maxLabel: "Extremely likely" }) },
  { id: "text-single", name: "Text, single line", page: q("What do your friends call your squad?", { kind: "text", multiline: false, maxLength: 300 }) },
  { id: "text-multi", name: "Text, multi-line", page: q("Anything else you’d like to tell us?", { kind: "text", multiline: true, maxLength: 300 }) },
  { id: "info", name: "Info text", page: q("Thanks for helping make Discord better. The next questions are about voice chat.", { kind: "info" }, false) },
  {
    id: "conjoint", name: "Conjoint",
    page: {
      type: "conjoint", text: "Which of these plans would you pick?",
      features: [{ label: "Plan", currency: "" }, { label: "Perk", currency: "" }, { label: "Monthly price", currency: "USD" }],
      concepts: [
        { label: "Plan 1", levels: [{ text: "Basic" }, { text: "Animated avatar", image: avatar(220), alt: "A blue Discord avatar" }, { text: "$2.99", price: 2.99 }] },
        { label: "Plan 2", levels: [{ text: "Full" }, { text: "Custom profile theme", image: avatar(0), alt: "A grey Discord avatar" }, { text: "$9.99", price: 9.99 }] },
        { label: "Plan 3", levels: [{ text: "Basic" }, { text: "Bigger uploads" }, { text: "$4.99", price: 4.99 }] },
      ],
    },
  },
  {
    id: "maxdiff", name: "MaxDiff",
    page: { type: "maxdiff", text: "Which of these matter most and least to you?", most: "Most important", least: "Least important", anchor: "How many of these would you actually use?", items: [c(401, "Faster app start"), c(402, "Better noise suppression"), c(403, "More emoji slots"), c(404, "Message scheduling")] },
  },
];

type Answer = { choiceIds?: number[]; text?: Record<number, string>; ranked?: number[]; matrix?: Record<number, number>; value?: number; free?: string; conjoint?: (number | null)[]; most?: number; least?: number; anchor?: string };

function QuestionFrame({ q, hint, error, children }: { q: Question; hint?: string | null; error?: string | null; children?: ReactNode }) {
  const id = `q${q.id}`;
  return (
    <div id={id} role="group" className="question_6VEs7c" tabIndex={-1} aria-labelledby={`${id}-label`}>
      <Text id={`${id}-label`} variant="body-md/semibold" color="text-strong" className="questionText_6VEs7c">
        <span dir="auto">{q.text}</span>
        {q.required && (<><span className="requiredMark_6VEs7c" aria-hidden>*</span><HiddenVisually>Required</HiddenVisually></>)}
      </Text>
      {hint && <Text variant="body-sm/normal" color="text-muted">{hint}</Text>}
      {children}
      {error && <Text variant="body-sm/medium" color="text-feedback-critical">{error}</Text>}
    </div>
  );
}

function PillScale({ min, max, minLabel, maxLabel, value, onChange }: { min: number; max: number; minLabel: string; maxLabel: string; value?: number; onChange: (v: number) => void }) {
  const vals = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const name = `scale-${min}-${max}`;
  return (
    <div className="scaleContainer_6VEs7c">
      <div className="scale_6VEs7c">
        <div className="scalePoints_6VEs7c" role="radiogroup">
          {vals.map((v) => (
            <div key={v} className="pill_6VEs7c">
              <input id={`${name}-${v}`} className="pillInput_6VEs7c" type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} />
              <label htmlFor={`${name}-${v}`} className="pillLabel_6VEs7c"><Text variant="body-md/medium" color="currentColor">{v}</Text></label>
            </div>
          ))}
        </div>
        {(minLabel || maxLabel) && (
          <div className="scaleLabels_6VEs7c">
            <Text variant="body-xs/normal" color="text-muted"><span dir="auto">{minLabel}</span></Text>
            <Text variant="body-xs/normal" color="text-muted"><span dir="auto">{maxLabel}</span></Text>
          </div>
        )}
      </div>
    </div>
  );
}

function TableRadio({ name, checked, label, onChange }: { name: string; checked: boolean; label: string; onChange: () => void }) {
  return (
    <label className="tableRadio_6VEs7c">
      <input className="tableRadioInput_6VEs7c" type="radio" name={name} checked={checked} onChange={onChange} />
      <span className="mana-radio-indicator" data-checked={checked ? "true" : undefined} aria-hidden />
      <HiddenVisually>{label}</HiddenVisually>
    </label>
  );
}

function RankQuestion({ q, body, answer, onChange }: { q: Question; body: Extract<Q, { kind: "rank" }>; answer: Answer; onChange: (a: Answer) => void }) {
  const ranked = answer.ranked ?? [];
  const limit = body.top ?? body.choices.length;
  const full = ranked.length >= limit;
  const byId = new Map(body.choices.map((c) => [c.id, c]));
  const available = body.choices.filter((c) => !ranked.includes(c.id));
  const [refused, setRefused] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const [over, setOver] = useState<"ranked" | "pool" | null>(null);
  const set = (r: number[]) => onChange({ ranked: r });
  const move = (from: number, to: number) => { const r = [...ranked]; const [x] = r.splice(from, 1); r.splice(to, 0, x); set(r); };
  const dropInto = (zone: "ranked" | "pool", index?: number) => {
    if (drag == null) return;
    const wasRanked = ranked.includes(drag);
    if (zone === "pool") { if (wasRanked) set(ranked.filter((x) => x !== drag)); }
    else if (wasRanked) { const from = ranked.indexOf(drag); move(from, index ?? ranked.length - 1); }
    else if (full) { setRefused(true); setTimeout(() => setRefused(false), 1800); }
    else set([...ranked.slice(0, index ?? ranked.length), drag, ...ranked.slice(index ?? ranked.length)]);
    setDrag(null); setOver(null);
  };
  const Handle = ({ id }: { id: number }) => (
    <div className="rankHandle_6VEs7c" tabIndex={0} role="button" aria-roledescription="drag handle" aria-label={`Drag ${byId.get(id)!.text}`} draggable
      onDragStart={() => setDrag(id)} onDragEnd={() => { setDrag(null); setOver(null); }}>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden><circle cx="4" cy="2" r="1.2" /><circle cx="8" cy="2" r="1.2" /><circle cx="4" cy="6" r="1.2" /><circle cx="8" cy="6" r="1.2" /><circle cx="4" cy="10" r="1.2" /><circle cx="8" cy="10" r="1.2" /></svg>
    </div>
  );
  const zone = (z: "ranked" | "pool") => ({
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); setOver(z); },
    onDragLeave: () => setOver(null),
    onDrop: (e: React.DragEvent) => { e.preventDefault(); e.stopPropagation(); dropInto(z); },
  });
  const dragRanked = drag != null && ranked.includes(drag);
  const dragPool = drag != null && !ranked.includes(drag);
  return (
    <QuestionFrame q={q} hint={body.top != null ? `Rank your top ${limit}` : "Rank every choice, starting with your favorite"}>
      <HiddenVisually>Drag to reorder. With a keyboard, press Control+D or Command+D to pick it up, the arrow keys to move, and Enter to drop.</HiddenVisually>
      <div className="rank_6VEs7c">
        <div className={["rankSection_6VEs7c", "rankDropZone_6VEs7c", dragPool && !full ? "rankDropZoneActive_6VEs7c" : "", dragPool && full && over === "ranked" ? "rankDropZoneRefused_6VEs7c" : ""].join(" ")} {...zone("ranked")}>
          <Text variant="body-sm/semibold" color="text-default">Your ranking</Text>
          {ranked.length === 0 ? <Text variant="body-sm/normal" color="text-muted" className="rankEmpty_6VEs7c">Drag choices here, or add them from the list below.</Text> : (
            <ol className="rankList_6VEs7c">
              {ranked.map((id, i) => (
                <li key={id} className={["rankItem_6VEs7c", drag === id ? "rankItemDragging_6VEs7c" : ""].join(" ")} onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }} onDrop={(e) => { e.preventDefault(); e.stopPropagation(); dropInto("ranked", i); }}>
                  <Handle id={id} />
                  <Text variant="body-md/semibold" color="text-strong" className="rankPosition_6VEs7c" aria-hidden>{i + 1}</Text>
                  <span className="rankLabel_6VEs7c" dir="auto">{byId.get(id)!.text}</span>
                  <IconButton size="sm" variant="secondary" icon={<ArrowSmallUpIcon />} aria-label={`Move ${byId.get(id)!.text} up`} disabled={i === 0} onClick={() => move(i, i - 1)} />
                  <IconButton size="sm" variant="secondary" icon={<ArrowSmallDownIcon />} aria-label={`Move ${byId.get(id)!.text} down`} disabled={i === ranked.length - 1} onClick={() => move(i, i + 1)} />
                  <IconButton size="sm" variant="secondary" icon={<XSmallIcon />} aria-label={`Remove ${byId.get(id)!.text} from ranking`} onClick={() => set(ranked.filter((x) => x !== id))} />
                </li>
              ))}
            </ol>
          )}
          {refused && <Text variant="body-sm/medium" color="text-feedback-critical" role="status">Your ranking is full. Remove a choice before adding another.</Text>}
        </div>
        {(available.length > 0 || dragRanked) && (
          <div className={["rankSection_6VEs7c", "rankDropZone_6VEs7c", dragRanked ? "rankDropZoneActive_6VEs7c" : ""].join(" ")} {...zone("pool")}>
            <Text variant="body-sm/semibold" color="text-default">Choices</Text>
            {available.length === 0 && <Text variant="body-sm/normal" color="text-muted" className="rankEmpty_6VEs7c">Drop here to remove it from your ranking.</Text>}
            {available.length > 0 && (
              <ul className="rankList_6VEs7c">
                {available.map((ch) => (
                  <li key={ch.id} className={["rankItem_6VEs7c", drag === ch.id ? "rankItemDragging_6VEs7c" : ""].join(" ")}>
                    <Handle id={ch.id} />
                    <span className="rankLabel_6VEs7c" dir="auto">{ch.text}</span>
                    <Button size="sm" variant="primary" text="Add" aria-label={`Add ${ch.text} to your ranking`} disabled={full} onClick={() => set([...ranked, ch.id])} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </QuestionFrame>
  );
}

function QuestionView({ q: question, answer, onChange, error }: { q: Question; answer: Answer; onChange: (a: Answer) => void; error?: string | null }) {
  const b = question.body;
  const ids = answer.choiceIds ?? [];
  const text = answer.text ?? {};
  switch (b.kind) {
    case "single":
      return (
        <QuestionFrame q={question} error={error}>
          <div className="radioGroup_6VEs7c">
            <BaseRadioGroup aria-labelledby={`q${question.id}-label`} options={b.choices.map((c) => ({ name: c.text, value: String(c.id) }))} value={ids[0] != null ? String(ids[0]) : (null as any)} onChange={(v) => onChange({ choiceIds: [Number(v)] })} />
          </div>
        </QuestionFrame>
      );
    case "dropdown":
      return (
        <QuestionFrame q={question} error={error}>
          <Select label={question.text} hideLabel placeholder="Select an option" options={b.choices.map((c) => ({ id: String(c.id), label: c.text, value: String(c.id) }))} value={ids[0] != null ? String(ids[0]) : undefined} onSelectionChange={(v) => onChange({ choiceIds: v ? [Number(v as string)] : [] })} />
        </QuestionFrame>
      );
    case "multi": {
      const nonExclusive = ids.filter((id) => !b.choices.find((c) => c.id === id)?.exclusive).length;
      const atMax = b.max != null && nonExclusive >= b.max;
      const hint = b.min != null && b.max != null ? (b.min === b.max ? `Select at least ${b.min}` : `Select ${b.min} to ${b.max}`) : b.min != null ? `Select at least ${b.min}` : b.max != null ? `Select up to ${b.max}` : null;
      const toggle = (c: Choice, on: boolean) => {
        let next = !on ? ids.filter((x) => x !== c.id) : c.exclusive ? [c.id] : [...ids.filter((x) => !b.choices.find((k) => k.id === x)?.exclusive), c.id];
        onChange({ choiceIds: next, text });
      };
      return (
        <QuestionFrame q={question} hint={hint} error={error}>
          <div className="choiceList_6VEs7c">
            {b.choices.map((c) => {
              const on = ids.includes(c.id);
              return (
                <Fragment key={c.id}>
                  <Checkbox label={c.text} checked={on} disabled={!on && atMax && !c.exclusive} onChange={(v) => toggle(c, v)} />
                  {c.allowText && on && (
                    <div className="choiceText_6VEs7c">
                      <TextInput label={`Tell us more about “${c.text}”`} value={text[c.id] ?? ""} maxLength={c.textMaxLength} onChange={(v) => onChange({ choiceIds: ids, text: { ...text, [c.id]: v } })} />
                    </div>
                  )}
                </Fragment>
              );
            })}
          </div>
        </QuestionFrame>
      );
    }
    case "rank":
      return <RankQuestion q={question} body={b} answer={answer} onChange={onChange} />;
    case "matrix": {
      const m = answer.matrix ?? {};
      return (
        <QuestionFrame q={question} error={error}>
          <div className="tableWrapper_6VEs7c">
            <table className="table_6VEs7c">
              <thead><tr><td />{b.scale.map((s) => <th key={s.id} scope="col" dir="auto">{s.text}</th>)}</tr></thead>
              <tbody>
                {b.rows.map((r) => (
                  <tr key={r.id} role="radiogroup" className={error && m[r.id] == null ? "rowError_6VEs7c" : undefined}>
                    <th scope="row"><span dir="auto">{r.text}</span></th>
                    {b.scale.map((s) => <td key={s.id}><TableRadio name={`m-${r.id}`} checked={m[r.id] === s.id} label={`${r.text}: ${s.text}`} onChange={() => onChange({ matrix: { ...m, [r.id]: s.id } })} /></td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </QuestionFrame>
      );
    }
    case "scale":
      return <QuestionFrame q={question} error={error}><PillScale {...b} value={answer.value} onChange={(v) => onChange({ value: v })} /></QuestionFrame>;
    case "text":
      return (
        <QuestionFrame q={question} error={error}>
          {b.multiline
            ? <TextArea label={question.text} hideLabel value={answer.free ?? ""} onChange={(v) => onChange({ free: v })} maxLength={b.maxLength} showCharacterCount autosize rows={4} />
            : <TextInput label={question.text} hideLabel value={answer.free ?? ""} onChange={(v) => onChange({ free: v })} maxLength={b.maxLength} showCharacterCount />}
        </QuestionFrame>
      );
    case "info":
      return <QuestionFrame q={question} />;
  }
}

function Conjoint({ page, answer, onChange }: { page: Extract<Page, { type: "conjoint" }>; answer: Answer; onChange: (a: Answer) => void }) {
  const chosen = answer.conjoint?.[0] ?? null;
  const set = (i: number) => onChange({ conjoint: [i] });
  return (
    <div className="pageQuestion_6VEs7c">
      <Text variant="body-md/semibold" color="text-strong"><span dir="auto">{page.text}</span></Text>
      <div className="tasks_6VEs7c">
        <div className="task_6VEs7c" role="radiogroup" aria-labelledby="cj-h">
          <Text id="cj-h" variant="body-sm/semibold" color="text-muted">Choice 1 of 1</Text>
          <div className="concepts_6VEs7c">
            {page.concepts.map((c, i) => (
              <div key={c.label} className="concept_6VEs7c">
                <input id={`cj-${i}`} className="pillInput_6VEs7c" type="radio" name="cj" checked={chosen === i} aria-label={c.label} onChange={() => set(i)} />
                <label htmlFor={`cj-${i}`} className="conceptCard_6VEs7c">
                  <Text variant="body-md/semibold" color="text-strong"><span dir="auto">{c.label}</span></Text>
                  {page.features.map((f, fi) => (
                    <div key={f.label}>
                      <Text variant="body-xs/normal" color="text-muted"><span dir="auto">{f.label}</span></Text>
                      {c.levels[fi].image && <img className="levelImage_6VEs7c" src={c.levels[fi].image} alt={c.levels[fi].alt} />}
                      <span dir="auto">{c.levels[fi].price != null && f.currency ? new Intl.NumberFormat(undefined, { style: "currency", currency: f.currency }).format(c.levels[fi].price!) : c.levels[fi].text}</span>
                    </div>
                  ))}
                </label>
              </div>
            ))}
          </div>
          <div className="pill_6VEs7c noneOption_6VEs7c">
            <input id="cj-none" className="pillInput_6VEs7c" type="radio" name="cj" checked={chosen === -1} onChange={() => set(-1)} />
            <label htmlFor="cj-none" className="pillLabel_6VEs7c"><Text variant="body-md/medium" color="currentColor">None of these</Text></label>
          </div>
        </div>
      </div>
    </div>
  );
}

function MaxDiff({ page, answer, onChange }: { page: Extract<Page, { type: "maxdiff" }>; answer: Answer; onChange: (a: Answer) => void }) {
  const pick = (side: "most" | "least", id: number) => {
    const o = side === "most" ? "least" : "most";
    onChange({ ...answer, [side]: id, [o]: answer[o] === id ? 0 : answer[o] });
  };
  return (
    <div className="pageQuestion_6VEs7c">
      <Text variant="body-md/semibold" color="text-strong"><span dir="auto">{page.text}</span></Text>
      <div className="tasks_6VEs7c">
        <section className="task_6VEs7c">
          <HiddenVisually>Set 1 of 1</HiddenVisually>
          <div className="tableWrapper_6VEs7c">
            <table className="table_6VEs7c">
              <thead><tr><th scope="col" dir="auto">{page.most}</th><td /><th scope="col" dir="auto">{page.least}</th></tr></thead>
              <tbody>
                {page.items.map((it) => (
                  <tr key={it.id}>
                    <td><TableRadio name="md-most" checked={answer.most === it.id} label={`${page.most}: ${it.text}`} onChange={() => pick("most", it.id)} /></td>
                    <th scope="row" dir="auto">{it.text}</th>
                    <td><TableRadio name="md-least" checked={answer.least === it.id} label={`${page.least}: ${it.text}`} onChange={() => pick("least", it.id)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="task_6VEs7c">
          <Text id="md-anchor" variant="body-md/semibold" color="text-strong"><span dir="auto">{page.anchor}</span></Text>
          <div className="radioGroup_6VEs7c">
            <BaseRadioGroup aria-labelledby="md-anchor" value={answer.anchor as any} onChange={(v) => onChange({ ...answer, anchor: v })} options={[{ name: "All of them", value: "all" }, { name: "Some of them", value: "some" }, { name: "None of them", value: "none" }]} />
          </div>
        </section>
      </div>
    </div>
  );
}

type Err = { text: string; key: string };
function check(fx: Page, a: Answer): Err[] {
  if (fx.type === "conjoint") return a.conjoint?.[0] == null ? [{ key: "page", text: "INVALID on page" }] : [];
  if (fx.type === "maxdiff") return a.most && a.least && a.anchor ? [] : [{ key: "page", text: "INVALID on page" }];
  const { question: qn } = fx; const b = qn.body;
  if (!qn.required || b.kind === "info") return [];
  const miss = (cond: boolean, t: string) => (cond ? [{ key: String(qn.id), text: t }] : []);
  switch (b.kind) {
    case "single": case "dropdown": return miss(!a.choiceIds?.length, `REQUIRED on question ${qn.id}`);
    case "multi": return miss((a.choiceIds?.length ?? 0) < (b.min ?? 1), `REQUIRED on question ${qn.id}`);
    case "rank": return miss((a.ranked?.length ?? 0) < (b.top ?? b.choices.length), `REQUIRED on question ${qn.id}`);
    case "matrix": return b.rows.filter((r) => a.matrix?.[r.id] == null).map((r) => ({ key: `${qn.id}-${r.id}`, text: `REQUIRED on question ${qn.id}, row ${r.id}` }));
    case "scale": return miss(a.value == null, `REQUIRED on question ${qn.id}`);
    case "text": return miss(!a.free?.trim(), `REQUIRED on question ${qn.id}`);
  }
  return [];
}

const SERVER_ERRORS = [
  { id: "stale", name: "STALE: the page is out of date", message: "This page is out of date.", code: "STALE" },
  { id: "too-long", name: "TOO_LONG: the response is over its size limit", message: "Your answers are too long.", code: "TOO_LONG" },
  { id: "invalid", name: "INVALID: anything else", message: "Something went wrong with your answers. Please try again.", code: "INVALID" },
];

function SurveyPage({ fixture }: { fixture: { id: string; page: Page } }) {
  const [answer, setAnswer] = useState<Answer>({});
  const [errors, setErrors] = useState<Err[]>([]);
  const [server, setServer] = useState("none");
  const [sent, setSent] = useState<{ kind: "accepted" | "rejected"; answer: Answer; error?: (typeof SERVER_ERRORS)[number] } | null>(null);
  const [rev, setRev] = useState(1);
  const [done, setDone] = useState(false);
  const page = fixture.page;
  const submit = () => {
    const e = check(page, answer);
    setErrors(e);
    if (e.length) return setSent(null);
    const se = SERVER_ERRORS.find((x) => x.id === server);
    if (!se) { setSent({ kind: "accepted", answer }); return; }
    setSent({ kind: "rejected", answer, error: se });
    setErrors([{ key: "page", text: `${se.code} on page` }]);
    if (se.code === "STALE") { setRev((r) => r + 1); setAnswer({}); }
  };
  const reset = () => { setAnswer({}); setErrors([]); setSent(null); setDone(false); setRev((r) => r + 1); };
  const errFor = (k: string) => errors.find((e) => e.key.startsWith(k))?.text ?? null;
  return (
    <>
      <div className="surface_sf7_MP" key={rev}>
        <div className="page_6VEs7c">
          {errors.length > 0 && (
            <div tabIndex={-1}>
              <InlineNotice type="critical" role="alert" message={sent?.error ? sent.error.message : errors.length === 1 ? "One answer needs your attention." : `${errors.length} answers need your attention.`} />
            </div>
          )}
          {page.type === "question" && <QuestionView q={page.question} answer={answer} onChange={setAnswer} error={errFor(String(page.question.id)) && "This question is required."} />}
          {page.type === "conjoint" && <Conjoint page={page} answer={answer} onChange={setAnswer} />}
          {page.type === "maxdiff" && <MaxDiff page={page} answer={answer} onChange={setAnswer} />}
          <div className="footer_6VEs7c"><Button variant="primary" text="Submit" onClick={submit} /></div>
        </div>
      </div>
      <div className="column_sf7_MP">
        <Select label="Simulate server error" description="Submit runs the client checks first. If they pass, the server answers with this instead of accepting." selectionMode="single" options={[{ id: "none", label: "None: the server accepts", value: "none" }, ...SERVER_ERRORS.map((s) => ({ id: s.id, label: s.name, value: s.id }))]} value={server} onSelectionChange={(v) => setServer((v as string) || "none")} />
        <div className="toolbar_sf7_MP"><Button size="sm" variant="secondary" text="Reset page" onClick={reset} /></div>
        {errors.length > 0 && (<><Text variant="body-sm/semibold" color="text-strong">{sent?.kind === "rejected" ? "Errors from the server" : "Errors from the client checks"}</Text><Text variant="mono-md/normal" color="text-feedback-warning" className="checks_sf7_MP">{errors.map((e) => e.text).join("\n")}</Text></>)}
        {sent && (<><Text variant="body-sm/semibold" color="text-strong">{sent.kind === "accepted" ? "Sent SubmitRequest (accepted)" : "Sent SubmitRequest"}</Text><pre className="code_sf7_MP" aria-label="Sent SubmitRequest">{JSON.stringify({ page_id: 10, revision: rev, answers: sent.answer }, null, 2)}</pre></>)}
        {sent?.kind === "rejected" && (<><Text variant="body-sm/semibold" color="text-strong">Server response: RenderedPage errors</Text><pre className="code_sf7_MP" aria-label="Server response">{JSON.stringify([{ page_id: 10, code: sent.error!.code, message: sent.error!.message }], null, 2)}</pre></>)}
        <details><summary><Text variant="body-sm/semibold" color="text-strong" tag="span">Rendered page (proto JSON)</Text></summary><pre className="code_sf7_MP">{JSON.stringify({ status: "IN_PROGRESS", page_id: 10, revision: rev, content: page }, null, 2)}</pre></details>
      </div>
    </>
  );
}

export function NativeSurveyStory() {
  const [id, setId] = useState(FIXTURES[0].id);
  const fx = FIXTURES.find((f) => f.id === id) ?? FIXTURES[0];
  return (
    <div className="root_sf7_MP">
      <div className="picker_sf7_MP">
        <Select label="Question type" selectionMode="single" options={FIXTURES.map((f) => ({ id: f.id, label: f.name, value: f.id }))} value={id} onSelectionChange={(v) => setId((v as string) || FIXTURES[0].id)} />
      </div>
      <div className="layout_sf7_MP"><SurveyPage key={id} fixture={fx} /></div>
    </div>
  );
}
