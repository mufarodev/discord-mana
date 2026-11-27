import { useMemo, useState, type ReactNode } from "react";
import {
  Button, ButtonGroup, CircleInformationIcon, IconButton, InlineNotice, Modal, PencilIcon, Spinner, Stack, Text, TextArea,
  TextInput, TrashIcon, Tooltip, Heading, Checkbox, TrophyIcon, MusicIcon, GameControllerIcon, Select,
} from "@mana/react";
import "./css/server-hub.css";
import "./canary.css";

const PEOPLE = ["Nova", "Pixel", "Kestrel", "Juniper", "Orbit", "Marlow", "Sable", "Quill", "Tango", "Ember", "Lyric", "Rook", "Wren", "Zephyr", "Indigo", "Cobalt"];
const me = "You";
const hue = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 11);
function Avatar({ name, size = 32, className }: { name: string; size?: number; className?: string }) {
  return (
    <span className={className} aria-hidden style={{ alignItems: "center", background: `hsl(${hue(name)} 55% 45%)`, borderRadius: "50%", color: "#fff", display: "inline-flex", flexShrink: 0, fontSize: size * 0.42, fontWeight: 700, height: size, justifyContent: "center", width: size }}>
      {name[0]}
    </span>
  );
}
const GAMES = ["Minecraft", "Valorant", "Fortnite", "Rocket League", "Apex Legends", "Roblox", "Genshin Impact", "Overwatch 2", "Helldivers 2", "Terraria"];
function GameIcon({ name, size = 24 }: { name: string; size?: number }) {
  return <span aria-hidden style={{ alignItems: "center", background: `hsl(${hue(name)} 60% 42%)`, borderRadius: size * 0.3, color: "#fff", display: "inline-flex", fontSize: size * 0.42, fontWeight: 700, height: size, justifyContent: "center", width: size }}>{name[0]}</span>;
}

function Frame({ title, icon, accessory, trailing, actions, edit, onEdit, onRemove, children }: { title: ReactNode; icon?: ReactNode; accessory?: ReactNode; trailing?: ReactNode; actions?: ReactNode; edit?: boolean; onEdit?: () => void; onRemove?: () => void; children: ReactNode }) {
  return (
    <div className="container_dzgIu6" data-guild-space-widget="">
      <div className={["header_dzgIu6", edit ? "draggable_dzgIu6" : ""].join(" ")}>
        <div className="titleGroup_dzgIu6">
          {icon && <div className="titleIcon_dzgIu6">{icon}</div>}
          <Heading variant="heading-sm/semibold" style={{ margin: 0 }}>{title}</Heading>
          {accessory}
        </div>
        {edit ? (
          <div className="actions_dzgIu6">
            {onEdit && <Tooltip text="Edit"><IconButton variant="icon-only" size="sm" icon={<PencilIcon />} aria-label="Edit" onClick={onEdit} /></Tooltip>}
            <Tooltip text="Remove Widget"><IconButton variant="icon-only" size="sm" icon={<TrashIcon />} aria-label="Remove Widget" onClick={onRemove} /></Tooltip>
          </div>
        ) : (trailing || actions) && (
          <div className="headerEnd_dzgIu6">{trailing && <div className="headerTrailing_dzgIu6">{trailing}</div>}{actions && <div className="actions_dzgIu6">{actions}</div>}</div>
        )}
      </div>
      <div className="body_dzgIu6">{children}</div>
    </div>
  );
}
const Center = ({ children, h = 180 }: { children: ReactNode; h?: number }) => <div style={{ alignItems: "center", display: "flex", flexDirection: "column", gap: 8, justifyContent: "center", minHeight: h, padding: 24, textAlign: "center" }}>{children}</div>;
const Loading = () => <Center><Spinner type="spinningCircle" aria-label="Loading" /></Center>;
const ErrorState = () => <Center><Text variant="body-md/semibold">Something went wrong</Text><Text variant="body-sm/normal" color="text-muted">We couldn't load this widget. Try again later.</Text></Center>;
const Frames = ({ label, cls, children }: { label: string; cls: string; children: ReactNode }) => <div className={`frame_xKsXVs ${cls}`}><Text variant="body-xs/medium" color="text-muted">{label}</Text>{children}</div>;
const TwoWidths = ({ node }: { node: ReactNode }) => (
  <div className="layout_xKsXVs">
    <Frames label="Narrow column (380px)" cls="narrow_xKsXVs">{node}</Frames>
    <Frames label="Wide column (685px)" cls="wide_xKsXVs">{node}</Frames>
  </div>
);

export function DraftNoticeStory({ width, outcome }: { width: string; outcome: string }) {
  const [published, setPublished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [last, setLast] = useState(outcome);
  if (last !== outcome) { setLast(outcome); setPublished(false); setFailed(false); setBusy(false); }
  const publish = () => {
    setBusy(true); setFailed(false);
    if (outcome === "pending") return;
    setTimeout(() => { setBusy(false); outcome === "success" ? setPublished(true) : setFailed(true); }, 600);
  };
  return (
    <div className={`frame_3wogve ${width === "narrow" ? "narrow_3wogve" : "wide_3wogve"}`}>
      {published ? <Text variant="body-sm/normal" color="text-muted">Published — the real notice unmounts here, and the tab appears for members.</Text> : (
        <div className="notice_opJNsq">
          <CircleInformationIcon size="sm" color="currentColor" className="icon_opJNsq" />
          {failed
            ? <Text variant="body-sm/medium" color="text-feedback-critical" className="message_opJNsq" role="alert">Uh oh, something went wrong. Please try again later.</Text>
            : <Text variant="body-sm/medium" color="text-muted" className="message_opJNsq">This Server Hub is a draft. Only server admins can see it until it's published.</Text>}
          <Button variant="secondary" size="sm" text="Publish" loading={busy} onClick={publish} />
        </div>
      )}
    </div>
  );
}

export function WidgetSlotStory({ mode, hydration }: { mode: string; hydration: string }) {
  const [cfg, setCfg] = useState({ title: "Image + Text", text: "Drop in, say hi, and check the pinned posts for the rules and event schedule.", image: true });
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(cfg);
  const edit = mode === "edit";
  const hydrated = hydration === "none" || hydration === "success";
  const node = (
    <Frame title={cfg.title} edit={edit} onEdit={() => { setDraft(cfg); setEditing(true); }} onRemove={() => {}}>
      {hydration === "loading" || hydration === "idle" ? <Loading /> : hydration === "error" ? <ErrorState /> : hydrated && (
        !cfg.text && !cfg.image ? <Center><Text variant="body-md/semibold">Add an image and some text</Text><Text variant="body-sm/normal" color="text-muted">Use the pencil to edit this widget.</Text></Center> : (
          <div className="container_csMpAf">
            {cfg.image && <div className="image_csMpAf" style={{ background: "linear-gradient(135deg, #5865f2, #eb459e)", aspectRatio: "16/9", width: "100%" }} role="img" aria-label="" />}
            {cfg.text && <Text variant="body-md/normal" color="text-subtle" className="text_csMpAf">{cfg.text}</Text>}
          </div>
        )
      )}
    </Frame>
  );
  const err = !draft.text && !draft.image ? "Add an image or some text." : null;
  return (
    <>
      <TwoWidths node={node} />
      <Modal open={editing} onClose={() => setEditing(false)} title="Image + Text" size="md">
        <Stack gap={16}>
          <TextInput label="Title" value={draft.title} maxLength={100} showCharacterCount onChange={(v) => setDraft({ ...draft, title: v })} />
          <Checkbox label="Show image" checked={draft.image} onChange={(v) => setDraft({ ...draft, image: v })} />
          <TextArea label="Text" value={draft.text} rows={3} autosize maxLength={500} showCharacterCount onChange={(v) => setDraft({ ...draft, text: v })} />
          {err && <InlineNotice type="critical" role="alert" message={err} />}
          <ButtonGroup fullWidth>
            <Button variant="secondary" text="Cancel" onClick={() => setEditing(false)} />
            <Button variant="primary" text="Save" onClick={() => { if (!err) { setCfg(draft); setEditing(false); } }} />
          </ButtonGroup>
        </Stack>
      </Modal>
    </>
  );
}

type Entry = { name: string; rank: number; days: number; secs: number; games: string[]; count: number };
const BASE = [
  { days: 7, secs: 7 * 86400 - 60, g: [0, 1, 2, 3, 4, 5, 6, 7] }, { days: 7, secs: 32 * 3600 + 2400, g: [1, 2, 3, 4, 5, 6, 8] }, { days: 5, secs: 26 * 3600 + 3000, g: [0, 2, 4, 6, 8, 9] },
  { days: 4, secs: 21 * 3600, g: [1, 3, 5, 7, 9] }, { days: 3, secs: 14 * 3600, g: [0, 1, 2, 3, 4] }, { days: 2, secs: 9 * 3600 + 2880, g: [2, 4, 6, 8] }, { days: 2, secs: 8 * 3600 + 720, g: [0, 3, 5, 9] },
  { days: 1, secs: 7 * 3600 + 2280, g: [1, 4, 7] }, { days: 1, secs: 6 * 3600 + 720, g: [0, 2, 8] }, { days: 1, secs: 5 * 3600 + 1140, g: [3, 6] }, { days: 1, secs: 4 * 3600 + 3420, g: [1, 9] }, { days: 1, secs: 4 * 3600 + 2760, g: [0, 5] },
  { days: 1, secs: 3 * 3600 + 2100, g: [4] }, { days: 1, secs: 2 * 3600 + 3060, g: [7] }, { days: 1, secs: 3600 + 1320, g: [2] }, { days: 1, secs: 3480, g: [5] }, { days: 1, secs: 2820, g: [8] }, { days: 1, secs: 2160, g: [0] }, { days: 1, secs: 1440, g: [6] }, { days: 1, secs: 660, g: [9] },
];
const STATS = { days: "Most Game Days", hours: "Most Game Time", games: "Most Unique Games" };
function buildEntries(count: number, placement: string): Entry[] {
  const list = BASE.slice(0, count).map((b, i) => ({ name: PEOPLE[i % PEOPLE.length], rank: i + 1, days: b.days, secs: b.secs, games: b.g.map((x) => GAMES[x]), count: b.g.length }));
  if (placement === "absent") return list;
  const idx = placement === "on-podium" ? 1 : 11;
  if (placement !== "outside-list") { list[idx] = { ...list[idx], name: me }; return list; }
  return [...list, { ...list[list.length - 1], name: me, rank: 25 }];
}
const metric = (e: Entry, stat: string) => {
  if (stat === "days") return { primary: `${e.days} ${e.days === 1 ? "day" : "days"}`, secondary: undefined };
  if (stat === "games") return { primary: `${e.count} ${e.count === 1 ? "game" : "games"}`, secondary: undefined };
  const h = Math.floor(e.secs / 3600), m = Math.floor((e.secs % 3600) / 60);
  return { primary: h ? `${h}h ${m}m` : `${m}m`, secondary: `${e.days} ${e.days === 1 ? "day" : "days"}` };
};
const MEDAL = ["#ffd24a", "#cfd8e3", "#d98a4a"];
function Games({ e }: { e: Entry }) {
  const vis = e.games.slice(0, e.count > 3 ? 2 : 3);
  const over = Math.max(0, e.count - vis.length);
  return (
    <div className="games_Ly3Qke"><div className="gameStack_Ly3Qke">
      {vis.map((g) => <span key={g} className="gameCell_Ly3Qke"><GameIcon name={g} /></span>)}
      {over > 0 && <span className="gameCell_Ly3Qke"><span className="gameOverflow_Ly3Qke" style={{ background: "var(--background-mod-strong)", borderRadius: 8, height: 24, width: 24 }}><Text variant="body-xs/semibold" color="text-subtle">+{over}</Text></span></span>}
    </div></div>
  );
}
function LbRow({ e, stat }: { e: Entry; stat: string }) {
  const m = metric(e, stat);
  const you = e.name === me;
  return (
    <div className={["row_Ly3Qke", you ? "rowCurrentUser_Ly3Qke" : ""].join(" ")}>
      <div className="identity_Ly3Qke">
        {e.rank <= 3
          ? <div className="rank_Ly3Qke"><span style={{ background: MEDAL[e.rank - 1], borderRadius: "50%", boxShadow: "inset 0 0 0 3px rgb(0 0 0 / .18)", height: 20, width: 20 }} aria-label={`Rank ${e.rank}`} /></div>
          : <div className="rankNumber_Ly3Qke"><Text variant="body-sm/semibold" color="text-muted">{e.rank}</Text></div>}
        <Avatar name={e.name} size={32} className="avatar_Ly3Qke" />
        <div className="member_Ly3Qke">
          <Text variant="heading-xs/semibold" color="text-default" lineClamp={1}>{e.name}</Text>
          <Text variant="body-xs/medium" color="text-subtle" lineClamp={1}>Last played {e.games[0]}</Text>
        </div>
      </div>
      <div className="metric_Ly3Qke" style={{ minWidth: 72 }}>
        <div className="metricPrimary_Ly3Qke"><Text variant="body-sm/medium" color="text-subtle">{m.primary}</Text></div>
        {m.secondary && <Text variant="body-xs/medium" color="text-muted">{m.secondary}</Text>}
      </div>
      <Games e={e} />
    </div>
  );
}
function Podium({ entries, stat }: { entries: Entry[]; stat: string }) {
  const order = ["columnFirst_i8iX4X", "columnSecond_i8iX4X", "columnThird_i8iX4X"];
  const tint = ["#FFB06F", "#8993FA", "#FF6831"];
  return (
    <div className="podium_i8iX4X" role="list" aria-label="Top three">
      {entries.map((e, i) => {
        const m = metric(e, stat);
        return (
          <div key={e.name} className={order[i]} role="listitem">
            <button type="button" className="pillarColumn_i8iX4X hoverActiveEffect_R0hw0B" style={{ color: "inherit", cursor: "pointer", font: "inherit", padding: "12px 8px 28px", position: "relative" }}>
              {i === 0 && <div className="winnerFlare_i8iX4X" aria-hidden />}
              <div className="background_i8iX4X" aria-hidden style={{ background: `linear-gradient(180deg, ${tint[i]}55, ${tint[i]}10)`, border: `1px solid ${tint[i]}66`, borderRadius: 12, clipPath: "polygon(0 0,100% 0,100% 84%,50% 100%,0 84%)", inset: 0, position: "absolute" }} />
              <div className="cardContent_i8iX4X" style={{ position: "relative", zIndex: 1 }}>
                <div className="avatarWrapper_i8iX4X" style={{ position: "relative" }}>
                  <Avatar name={e.name} size={i === 0 ? 72 : 40} className="avatar_i8iX4X" />
                  <span className="medalBadge_i8iX4X" aria-hidden style={{ border: `3px solid ${MEDAL[i]}`, borderRadius: "50%", inset: -4, position: "absolute" }} />
                </div>
                <div className="labels_i8iX4X">
                  <Text variant="body-sm/semibold" color="text-default" lineClamp={1} className="pillarName_i8iX4X">{e.name}</Text>
                  <div className="pillarMetrics_i8iX4X">
                    <Text variant="body-xs/medium" color="text-default" lineClamp={1} className="pillarMetric_i8iX4X">{m.primary}</Text>
                    {m.secondary && <Text variant="body-xs/medium" color="text-muted" lineClamp={1} className="pillarMetric_i8iX4X">{m.secondary}</Text>}
                  </div>
                </div>
              </div>
            </button>
          </div>
        );
      })}
    </div>
  );
}
export function LeaderboardStory({ state, stat, currentUserPlacement }: { state: string; stat: string; currentUserPlacement: string }) {
  const entries = useMemo(() => buildEntries(state === "empty" ? 2 : 20, currentUserPlacement), [state, currentUserPlacement]);
  const ended = state === "ended";
  const body = state === "loading" ? <Loading /> : state === "error" ? <ErrorState /> : state === "empty" ? (
    <Center h={300}><Text variant="body-md/semibold">Who is on top of the leaderboard?</Text><Text variant="body-sm/normal" color="text-muted">There need to be at least 5 server members sharing their gaming activity to have a leaderboard enabled.</Text></Center>
  ) : (
    <div className="body_yz6RlA">
      <div className="listArea_yz6RlA"><div className="list_yz6RlA" style={{ maxHeight: 420, overflow: "auto" }}>
        <Podium entries={entries.slice(0, 3)} stat={stat} />
        {entries.slice(3).map((e) => <LbRow key={e.rank + e.name} e={e} stat={stat} />)}
      </div></div>
      <div className="footer_yz6RlA"><div className="footerContent_yz6RlA"><Text variant="body-xs/medium" color="text-subtle">Updates daily</Text></div></div>
    </div>
  );
  const node = (
    <Frame title={STATS[stat as keyof typeof STATS]} icon={<TrophyIcon size="xs" color="var(--icon-subtle)" aria-hidden />}
      accessory={ended ? <span className="badge_8OcjHa badgeEnded_8OcjHa" style={{ background: "var(--background-mod-strong)", borderRadius: 4, color: "var(--text-muted)", fontSize: 11, fontWeight: 700, marginInlineStart: 6, padding: "1px 6px", textTransform: "uppercase" }}>Ended</span> : null}>
      {body}
    </Frame>
  );
  const winner = { stat, label: "Winner" };
  return (
    <div className="layout_xKsXVs">
      <Frames label="Narrow column (380px)" cls="narrow_xKsXVs">{node}</Frames>
      <Frames label="Wide column (685px)" cls="wide_xKsXVs">{node}</Frames>
      <Frames label="Badges" cls="">
        <Stack gap={16}>
          {[["Winner", "Winner"], ["Winner on a streak", "3 week streak"], ["Current leader", "Leader"]].map(([l, e]) => (
            <Stack key={l} direction="horizontal" align="center" gap={8}>
              <Text variant="body-sm/normal">{l}</Text>
              <span style={{ background: "var(--background-mod-strong)", borderRadius: 999, fontSize: 12, padding: "2px 8px" }}>{e}</span>
            </Stack>
          ))}
        </Stack>
      </Frames>
      <span hidden>{winner.label}</span>
    </div>
  );
}

const SONGS = [
  { t: "Creature In The Black Night", a: "Dayseeker", plays: 21, l: 8, ch: 2 }, { t: "New Genesis", a: "Ado", plays: 17, l: 6, ch: -4 }, { t: "Cruel Summer", a: "Taylor Swift", plays: 14, l: 5 },
  { t: "Anti-Hero", a: "Taylor Swift", plays: 11, l: 5 }, { t: "Mr. Brightside", a: "The Killers", plays: 9, l: 4 }, { t: "Unknown track", a: "", plays: 6, l: 2 },
];
const ARTISTS = [{ a: "Dayseeker", plays: 38, l: 11 }, { a: "Taylor Swift", plays: 25, l: 9 }, { a: "Ado", plays: 17, l: 6 }, { a: "The Killers", plays: 9, l: 4 }, { a: "Unknown artist", plays: 5, l: 2 }];
const Cover = ({ name, round }: { name: string; round?: boolean }) => <span aria-hidden style={{ background: `linear-gradient(135deg, hsl(${hue(name)} 65% 50%), hsl(${(hue(name) + 60) % 360} 60% 30%))`, borderRadius: round ? "50%" : 6, flexShrink: 0, height: 40, width: 40 }} />;
function MusicList({ children }: { children: ReactNode }) { return <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: 8 }}>{children}</div>; }
const MRow = ({ n, cover, title, sub, right }: { n: number; cover: ReactNode; title: string; sub?: string; right: ReactNode }) => (
  <div className="row_riTqay" style={{ alignItems: "center", borderRadius: 8, display: "flex", gap: 12, padding: 8 }}>
    <Text variant="body-sm/semibold" color="text-muted" style={{ textAlign: "center", width: 20 }}>{n}</Text>{cover}
    <div style={{ flex: 1, minWidth: 0 }}><Text variant="body-md/semibold" lineClamp={1}>{title}</Text>{sub && <Text variant="body-xs/medium" color="text-muted" lineClamp={1}>{sub}</Text>}</div>{right}
  </div>
);
export function PopularMusicStory({ state, mode, viewerPlacement }: { state: string; mode: string; viewerPlacement: string }) {
  const [tab, setTab] = useState<"songs" | "artists" | "listeners">("songs");
  const populated = state === "populated" || state === "minimal";
  const listeners = PEOPLE.slice(0, 5).map((n, i) => ({ n: viewerPlacement === "listed" && i === 1 ? me : n, plays: [32, 21, 15, 14, 9][i] }));
  const opts = [["songs", "Top Songs"], ["artists", "Top Artists"], ["listeners", "Top Listeners"]] as const;
  const tabs = (
    <>
      <div className="cv-tabs-select">
        <Select label="Popular Music views" hideLabel options={opts.map(([id, label]) => ({ id, label, value: id }))} value={tab} onSelectionChange={(v) => setTab(v as any)} />
      </div>
      <div className="tabs_uH52YQ cv-tabs" role="tablist" aria-label="Popular Music views">
        {opts.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className="tab_uH52YQ" onClick={() => setTab(k)}>
            <Text className="label_uH52YQ" tag="span" variant="body-xs/medium" color="none">{l}</Text>
          </button>
        ))}
      </div>
    </>
  );
  let body: ReactNode;
  if (mode === "edit" && state !== "populated") body = <Center><Text variant="body-md/semibold">Save to see popular music</Text></Center>;
  else if (state === "loading") body = <Loading />;
  else if (state === "error") body = <ErrorState />;
  else if (state === "empty") body = <Center h={240}><Text variant="body-md/semibold">Not enough data yet</Text><Text variant="body-sm/normal" color="text-muted">At least 5 server members need to be sharing their Spotify listening activity to show popular music.</Text></Center>;
  else body = (
    <div className="body_bVqcFA"><div className="content_bVqcFA"><div key={tab} className="panel_bVqcFA cv-mfa-slides" role="tabpanel" tabIndex={0}>
      <MusicList>
        {tab === "songs" && SONGS.map((s, i) => (
          <MRow key={i} n={i + 1} cover={<Cover name={s.t} />} title={state === "minimal" ? "Unknown track" : s.t} sub={state === "minimal" ? undefined : s.a || undefined}
            right={<div style={{ textAlign: "end" }}><Text variant="body-sm/semibold">{s.plays} plays</Text><Text variant="body-xs/medium" color={s.ch && s.ch < 0 ? "text-feedback-critical" : "text-muted"}>{s.ch ? `${s.ch > 0 ? "▲" : "▼"} ${Math.abs(s.ch)}%` : `${s.l} listeners`}</Text></div>} />
        ))}
        {tab === "artists" && ARTISTS.map((a, i) => <MRow key={i} n={i + 1} cover={<Cover name={a.a} round />} title={state === "minimal" ? "Unknown artist" : a.a} sub={`${a.l} listeners`} right={<Text variant="body-sm/semibold">{a.plays} plays</Text>} />)}
        {tab === "listeners" && listeners.map((l, i) => <MRow key={i} n={i + 1} cover={<Avatar name={l.n} size={40} />} title={l.n} sub={state === "minimal" ? undefined : SONGS[i].t} right={<Text variant="body-sm/semibold">{l.plays} plays</Text>} />)}
      </MusicList>
      <div style={{ borderTop: "1px solid var(--border-subtle)", display: "flex", gap: 16, padding: "8px 16px" }}>
        <Text variant="body-xs/medium" color="text-muted">1,204 plays</Text><Text variant="body-xs/medium" color="text-muted">14 listeners</Text><Text variant="body-xs/medium" color="text-muted">21h 24m listened</Text>
      </div>
    </div></div></div>
  );
  const node = <Frame title="Popular Music" icon={<MusicIcon size="xs" color="var(--icon-subtle)" aria-hidden />} edit={mode === "edit"} onRemove={() => {}} trailing={populated && mode !== "edit" ? tabs : undefined}>{body}</Frame>;
  return (
    <div className="layout_LiMjrt">
      <div className="frame_LiMjrt wide_LiMjrt"><Text variant="body-xs/medium" color="text-muted">Wide (685px)</Text>{node}</div>
      <div className="frame_LiMjrt narrow_LiMjrt"><Text variant="body-xs/medium" color="text-muted">Narrow (380px)</Text>{node}</div>
      <div className="frame_LiMjrt minimum_LiMjrt"><Text variant="body-xs/medium" color="text-muted">Minimum (320px)</Text>{node}</div>
    </div>
  );
}

export function PopularGamesStory({ state }: { state: string }) {
  const n = state === "few" ? 2 : 5;
  const users = [8, 6, 5, 4, 3];
  const body = state === "loading" ? <Loading /> : state === "error" ? <ErrorState /> : state === "empty"
    ? <Center><Text variant="body-md/semibold">Not enough data yet</Text><Text variant="body-sm/normal" color="text-muted">Share your gaming activity to help unlock popular games.</Text></Center>
    : (
      <div className="body_7V4PrP" style={{ padding: 8 }}>
        <Text variant="body-xs/medium" color="text-muted" style={{ padding: "4px 8px" }}>{state === "few" ? "6" : "42"} members played {state === "few" ? 2 : 89} games this week</Text>
        {GAMES.slice(0, n).map((g, i) => (
          <div key={g} className="game_zECB2R" style={{ alignItems: "center", borderRadius: 8, display: "flex", gap: 12, padding: 8 }}>
            <GameIcon name={g} size={40} />
            <div style={{ flex: 1, minWidth: 0 }}><Text variant="body-md/semibold" lineClamp={1}>{g}</Text><Text variant="body-xs/medium" color="text-muted">{state === "few" ? 3 - i : users[i]} players</Text></div>
            <div style={{ display: "flex" }}>{PEOPLE.slice(i, i + 3).map((p, k) => <span key={p} style={{ marginInlineStart: k ? -8 : 0 }}><Avatar name={p} size={24} /></span>)}</div>
          </div>
        ))}
      </div>
    );
  return <TwoWidths node={<Frame title="Popular Games" icon={<GameControllerIcon size="xs" color="var(--icon-subtle)" aria-hidden />}>{body}</Frame>} />;
}
