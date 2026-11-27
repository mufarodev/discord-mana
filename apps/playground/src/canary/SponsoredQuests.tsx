import { useCallback, useRef, useState } from "react";
import { CloseButton, Text, Tooltip, useAccessibilityPreferences } from "@mana/react";

const GAMES = ["Fortnite", "Minecraft", "Valorant", "Genshin Impact", "Apex Legends", "Rocket League", "Roblox", "Overwatch 2", "Marvel Rivals", "Helldivers 2"];
const hue = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 360, 7);

function GameTile({ name }: { name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion } = useAccessibilityPreferences();
  const move = useCallback((e: React.MouseEvent) => {
    if (!ref.current || reducedMotion.enabled) return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top, hw = r.width / 2, hh = r.height / 2;
    ref.current.style.transform = `rotateX(${-(((y - hh) / hh) * 15)}deg) rotateY(${((x - hw) / hw) * 15}deg)`;
  }, [reducedMotion.enabled]);
  const leave = useCallback(() => { if (ref.current && !reducedMotion.enabled) ref.current.style.transform = "rotateX(0deg) rotateY(0deg)"; }, [reducedMotion.enabled]);
  const h = hue(name);
  return (
    <Tooltip text={name}>
      <button type="button" className="cv-gs-tile-btn" onMouseMove={move} onMouseLeave={leave} aria-label={name}>
        <div ref={ref} className="cv-gs-tile">
          <div className="cv-gs-art" style={{ background: `linear-gradient(160deg, hsl(${h} 70% 55%), hsl(${(h + 50) % 360} 65% 28%))` }}>
            <span>{name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
          </div>
        </div>
      </button>
    </Tooltip>
  );
}

function Slot() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="75" height="96" viewBox="0 0 75 96" fill="none" aria-hidden>
      <rect x="1" y="1" width="73" height="94" rx="8" fill="var(--background-surface-high)" />
      <rect x="0.5" y="0.5" width="74" height="95" rx="8.5" stroke="var(--border-normal)" strokeOpacity="0.2" />
      <path d="M2.53418 3L73.0342 93.5" stroke="var(--border-normal)" strokeOpacity="0.2" />
    </svg>
  );
}

export function GameSheetStory({ gameIds }: { gameIds: string }) {
  const custom = gameIds.split(",").map((s) => s.trim()).filter(Boolean);
  const games = (custom.length ? custom : GAMES.slice(0, 8)).slice(0, 10);
  const n = games.length;
  const empty = n <= 4 ? 4 - n : n === 5 ? 0 : n <= 8 ? 8 - n : 10 - n;
  const [open, setOpen] = useState(true);
  return (
    <div className="cv-gs-layout">
      <Text variant="body-xs/normal" color="text-muted">Quest: Eligible games (sponsored play quest)</Text>
      <div className="cv-gs-sheet-wrap">
        {open ? (
          <div className="cv-gs-sheet">
            <div className="cv-gs-header">
              <div className="cv-gs-header-main">
                <div className="cv-gs-game-tile" style={{ background: "linear-gradient(160deg, #5865f2, #3b3f9e)" }} />
                <div className="cv-gs-header-text">
                  <Text variant="body-sm/semibold" color="text-strong">Action Packed</Text>
                  <Text variant="body-sm/normal" color="text-muted">Your reward awaits.</Text>
                </div>
              </div>
              <CloseButton aria-label="Close" onClick={() => setOpen(false)} />
            </div>
            <div className="cv-gs-grid">
              {games.map((g) => <GameTile key={g} name={g} />)}
              {Array.from({ length: empty }, (_, i) => <Slot key={i} />)}
            </div>
          </div>
        ) : (
          <button type="button" className="cv-gs-reopen" onClick={() => setOpen(true)}>Reopen game sheet</button>
        )}
      </div>
      <Text variant="body-xs/normal" color="text-muted">Clicking a game opens its profile and sends quest click analytics for this quest. Games that fail to load open the game sheet error modal.</Text>
    </div>
  );
}
