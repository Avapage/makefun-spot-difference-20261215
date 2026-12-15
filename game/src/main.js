// Twin Lanterns: a spot-the-difference game in three painted scenes.
// The same scene is rendered twice, side by side; the twin carries seven
// quiet changes. Click either picture to ring a difference. Everything is
// drawn and synthesized in code, so the game plays offline from its files.
import { SCENES } from "./scenes.js";
import { PW, PH, roundRect } from "./paint.js";
import * as sfx from "./audio.js";

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");
const els = {
  sceneName: document.getElementById("scene-name"),
  remain: document.getElementById("remain"),
  remainLabel: document.getElementById("remain-label"),
  pips: document.getElementById("pips"),
  score: document.getElementById("score"),
  time: document.getElementById("time"),
  streak: document.getElementById("streak"),
  hints: document.getElementById("hints"),
  message: document.getElementById("message"),
  levels: document.getElementById("levels"),
  hint: document.getElementById("hint"),
  restart: document.getElementById("restart"),
  sound: document.getElementById("sound"),
  win: document.getElementById("win"),
  winTitle: document.getElementById("win-title"),
  winStats: document.getElementById("win-stats"),
  again: document.getElementById("again"),
  next: document.getElementById("next"),
};

// Panel placement inside the 1280 by 612 stage.
const PANELS = [
  { x: 34, y: 66, title: "ORIGINAL" },
  { x: 686, y: 66, title: "THE TWIN" },
];
const params = new URLSearchParams(location.search);
const shotMode = params.has("shot");

const state = {
  level: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  startedAt: performance.now(),
  penaltySec: 0,
  frozenSec: null,
  cursor: { panel: 0, x: PW / 2, y: PH / 2, visible: false },
  shake: { panel: -1, until: 0 },
  wrongMark: null, // {panel, x, y, until}
  hintMark: null, // {index, until}
  bursts: [], // sparkle particles on a find
  lastFind: null, // {index, at} for the ring pop animation
  won: false,
};

function scene() { return SCENES[state.level]; }
function remain() { return scene().diffs.length - state.found.size; }

function elapsedSec() {
  if (state.frozenSec !== null) return state.frozenSec;
  return (performance.now() - state.startedAt) / 1000 + state.penaltySec;
}

function fmtTime(sec) {
  const s = Math.floor(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function say(text) { els.message.textContent = text; }

function startLevel(level, keepScore = false) {
  state.level = ((level % SCENES.length) + SCENES.length) % SCENES.length;
  state.found = new Set();
  if (!keepScore) state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.mistakes = 0;
  state.hintsLeft = 3;
  state.hintsUsed = 0;
  state.startedAt = performance.now();
  state.penaltySec = 0;
  state.frozenSec = null;
  state.wrongMark = null;
  state.hintMark = null;
  state.bursts = [];
  state.lastFind = null;
  state.won = false;
  els.win.hidden = true;
  els.sceneName.textContent = scene().name;
  say("Click either picture where the twins disagree.");
  syncHud();
  draw(performance.now());
}

function syncHud() {
  const left = remain();
  els.remain.textContent = String(left);
  els.remainLabel.textContent = left === 1 ? "difference remains" : "differences remain";
  els.pips.innerHTML = scene().diffs
    .map((_, i) => `<i class="${state.found.has(i) ? "found" : ""}"></i>`)
    .join("");
  els.score.textContent = String(state.score);
  els.streak.textContent = `x${state.streak}`;
  els.hints.textContent = String(state.hintsLeft);
  els.hint.disabled = state.hintsLeft <= 0 || state.won;
  [...els.levels.children].forEach((btn, i) => {
    btn.classList.toggle("active", i === state.level);
    btn.setAttribute("aria-pressed", i === state.level ? "true" : "false");
  });
}

// Level tabs.
SCENES.forEach((sc, i) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = sc.tab;
  btn.addEventListener("click", () => { sfx.clickTick(); startLevel(i); });
  els.levels.appendChild(btn);
});

function mark(panel, x, y) {
  if (state.won) return;
  const diffs = scene().diffs;
  // Nearest unfound difference within its ring radius wins the click.
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r + 10 && dist < bestDist) { best = i; bestDist = dist; }
  });
  const now = performance.now();
  if (best >= 0) {
    state.found.add(best);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 150 + (state.streak - 1) * 40;
    state.score += gained;
    state.lastFind = { index: best, at: now };
    spawnBurst(panel, diffs[best].x, diffs[best].y);
    sfx.foundChime(state.streak);
    if (remain() === 0) {
      win();
    } else {
      say(`Found: ${diffs[best].label}. +${gained} points, ${remain()} to go.`);
    }
  } else {
    // Clicking an already ringed difference is free; anything else costs.
    const already = diffs.some((d, i) => state.found.has(i) && Math.hypot(d.x - x, d.y - y) <= d.r + 10);
    if (already) {
      say("That one is already ringed. Keep hunting.");
      return;
    }
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 50);
    state.penaltySec += 5;
    state.shake = { panel, until: now + 420 };
    state.wrongMark = { panel, x, y, until: now + 700 };
    sfx.wrongBuzz();
    say("The twins agree there. Minus 50 points and 5 seconds.");
  }
  syncHud();
}

function win() {
  state.won = true;
  state.frozenSec = elapsedSec();
  const timeBonus = Math.max(0, 600 - Math.floor(state.frozenSec) * 3);
  state.score += timeBonus;
  sfx.winFanfare();
  els.winTitle.textContent = `${scene().name}, reconciled`;
  els.winStats.textContent =
    `All ${scene().diffs.length} differences found in ${fmtTime(state.frozenSec)} ` +
    `with ${state.mistakes} wrong guess${state.mistakes === 1 ? "" : "es"}, ` +
    `${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"} and a best streak of x${state.bestStreak}. ` +
    `Time bonus +${timeBonus}. Score ${state.score}.`;
  els.next.textContent = state.level === SCENES.length - 1 ? "Back to the market" : "Next scene";
  // A short beat so the final ring lands before the card rises.
  setTimeout(() => { if (state.won) els.win.hidden = false; }, shotMode ? 0 : 650);
  say("Every difference ringed. Beautifully spotted.");
}

function useHint() {
  if (state.won || state.hintsLeft <= 0) return;
  const open = scene().diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  if (!open.length) return;
  const pick = open[Math.floor(Math.random() * open.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 75);
  state.hintMark = { index: pick, until: performance.now() + 1800 };
  sfx.hintPing();
  say("A lantern glows near one of the remaining differences. Minus 75 points.");
  syncHud();
}

function spawnBurst(panel, x, y) {
  const p = PANELS[panel];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 0.05 + Math.random() * 0.11;
    state.bursts.push({
      x: p.x + x, y: p.y + y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 0.03,
      born: performance.now(), life: 620 + Math.random() * 260,
      col: i % 3 === 0 ? "#2fd4c4" : "#ffd97a",
    });
  }
}

/* ---------------- Drawing ---------------- */

function draw(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, "#241739"); bg.addColorStop(1, "#180f2a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // Faint starfield behind the frames.
  ctx.fillStyle = "rgba(255,240,210,0.5)";
  for (let i = 0; i < 70; i++) {
    const x = ((i * 173) % 1280), y = ((i * 97) % 612);
    ctx.globalAlpha = 0.12 + ((i * 37) % 40) / 100;
    ctx.beginPath(); ctx.arc(x, y, 1.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  PANELS.forEach((panel, pi) => drawPanel(panel, pi, now));

  // Centre divider medallion.
  const cx = 640, cy = 66 + PH / 2;
  ctx.fillStyle = "#312244";
  ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#f4b942"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = "#ffd97a";
  ctx.font = "700 21px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("vs", cx, cy + 1);
  ctx.strokeStyle = "rgba(244,185,66,0.4)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(cx, 84); ctx.lineTo(cx, cy - 42); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy + 42); ctx.lineTo(cx, 66 + PH - 18); ctx.stroke();

  // Sparkle bursts.
  state.bursts = state.bursts.filter((b) => now - b.born < b.life);
  for (const b of state.bursts) {
    const t = (now - b.born) / b.life;
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = b.col;
    ctx.beginPath();
    ctx.arc(b.x + b.vx * (now - b.born), b.y + b.vy * (now - b.born) + t * t * 26, 3.2 * (1 - t) + 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPanel(panel, pi, now) {
  let shakeX = 0;
  if (state.shake.panel === pi && now < state.shake.until) {
    const left = (state.shake.until - now) / 420;
    shakeX = Math.sin(now / 28) * 7 * left;
  }
  const x = panel.x + shakeX, y = panel.y;

  // Gilt frame.
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  ctx.fillStyle = "#17102a";
  roundRect(ctx, x - 10, y - 10, PW + 20, PH + 20, 18); ctx.fill();
  ctx.restore();
  const gilt = ctx.createLinearGradient(x, y - 10, x, y + PH + 10);
  gilt.addColorStop(0, "#ffd97a"); gilt.addColorStop(0.5, "#c98a2e"); gilt.addColorStop(1, "#8a5a1e");
  ctx.strokeStyle = gilt; ctx.lineWidth = 3.4;
  roundRect(ctx, x - 10, y - 10, PW + 20, PH + 20, 18); ctx.stroke();
  ctx.strokeStyle = "rgba(255,240,210,0.35)"; ctx.lineWidth = 1.2;
  roundRect(ctx, x - 4, y - 4, PW + 8, PH + 8, 13); ctx.stroke();

  // The painting itself, clipped to the frame.
  ctx.save();
  roundRect(ctx, x, y, PW, PH, 10); ctx.clip();
  ctx.translate(x, y);
  scene().paint(ctx, pi === 1);
  ctx.restore();

  // Found rings on both pictures, with a pop on the newest.
  scene().diffs.forEach((d, i) => {
    if (!state.found.has(i)) return;
    let scale = 1;
    if (state.lastFind && state.lastFind.index === i) {
      const t = Math.min(1, (now - state.lastFind.at) / 340);
      scale = 1.55 - 0.55 * (1 - Math.pow(1 - t, 3));
    }
    ring(x + d.x, y + d.y, d.r * scale, "#2fd4c4", now);
  });

  // Hint glow pulsing on both pictures.
  if (state.hintMark && now < state.hintMark.until) {
    const d = scene().diffs[state.hintMark.index];
    const pulse = 1 + Math.sin(now / 130) * 0.14;
    const fade = Math.min(1, (state.hintMark.until - now) / 500);
    ctx.save();
    ctx.globalAlpha = fade;
    ring(x + d.x, y + d.y, d.r * 1.25 * pulse, "#ffd97a", now);
    ctx.restore();
  }

  // Wrong-guess cross.
  if (state.wrongMark && state.wrongMark.panel === pi && now < state.wrongMark.until) {
    const m = state.wrongMark;
    const fade = (m.until - now) / 700;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.strokeStyle = "#ff6b7a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    const r = 15;
    ctx.beginPath();
    ctx.moveTo(x + m.x - r, y + m.y - r); ctx.lineTo(x + m.x + r, y + m.y + r);
    ctx.moveTo(x + m.x + r, y + m.y - r); ctx.lineTo(x + m.x - r, y + m.y + r);
    ctx.stroke();
    ctx.restore();
  }

  // Brass keyboard cursor.
  if (state.cursor.visible && state.cursor.panel === pi && !state.won) {
    const cur = state.cursor;
    ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 6]);
    ctx.beginPath(); ctx.arc(x + cur.x, y + cur.y, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ffd97a";
    ctx.beginPath(); ctx.arc(x + cur.x, y + cur.y, 3.4, 0, Math.PI * 2); ctx.fill();
  }

  // Panel caption plate.
  ctx.fillStyle = "rgba(23,16,42,0.92)";
  const label = pi === 0 ? "ORIGINAL" : "THE TWIN";
  ctx.font = "700 15px Verdana, sans-serif";
  const w = ctx.measureText(label).width + 34;
  roundRect(ctx, x + PW / 2 - w / 2, y - 34, w, 27, 13); ctx.fill();
  ctx.strokeStyle = "rgba(244,185,66,0.65)"; ctx.lineWidth = 1.4; ctx.stroke();
  ctx.fillStyle = "#ffd97a";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(label, x + PW / 2, y - 20);
}

function ring(x, y, r, col, now) {
  ctx.save();
  ctx.shadowColor = col; ctx.shadowBlur = 13;
  ctx.strokeStyle = col; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, r - 4, -0.4, Math.PI * 0.75); ctx.stroke();
  // Four small ticks so the ring reads at screenshot size.
  ctx.strokeStyle = col; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4 + Math.sin(now / 900) * 0.05;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3));
    ctx.lineTo(x + Math.cos(a) * (r + 10), y + Math.sin(a) * (r + 10));
    ctx.stroke();
  }
  ctx.restore();
}

/* ---------------- Input ---------------- */

function toScene(event) {
  const rect = canvas.getBoundingClientRect();
  const sx = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const sy = ((event.clientY - rect.top) / rect.height) * canvas.height;
  for (let pi = 0; pi < PANELS.length; pi++) {
    const p = PANELS[pi];
    if (sx >= p.x && sx <= p.x + PW && sy >= p.y && sy <= p.y + PH) {
      return { panel: pi, x: sx - p.x, y: sy - p.y };
    }
  }
  return null;
}

canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  const hit = toScene(event);
  if (!hit) return;
  state.cursor = { panel: hit.panel, x: hit.x, y: hit.y, visible: false };
  mark(hit.panel, hit.x, hit.y);
  draw(performance.now());
});

canvas.addEventListener("pointermove", (event) => {
  const hit = toScene(event);
  canvas.style.cursor = hit && !state.won ? "crosshair" : "default";
});

window.addEventListener("keydown", (event) => {
  const key = event.key;
  const cur = state.cursor;
  const step = event.shiftKey ? 42 : 16;
  if (key.startsWith("Arrow")) {
    event.preventDefault();
    cur.visible = true;
    if (key === "ArrowLeft") cur.x = Math.max(12, cur.x - step);
    if (key === "ArrowRight") cur.x = Math.min(PW - 12, cur.x + step);
    if (key === "ArrowUp") cur.y = Math.max(12, cur.y - step);
    if (key === "ArrowDown") cur.y = Math.min(PH - 12, cur.y + step);
  } else if (key === "Tab") {
    event.preventDefault();
    cur.visible = true;
    cur.panel = 1 - cur.panel;
  } else if (key === "Enter" || key === " ") {
    if (document.activeElement === canvas || cur.visible) {
      event.preventDefault();
      cur.visible = true;
      mark(cur.panel, cur.x, cur.y);
    }
  } else if (key === "h" || key === "H") {
    useHint();
  } else if (key === "r" || key === "R") {
    startLevel(state.level);
  } else if (key === "m" || key === "M") {
    toggleSound();
  } else if (["1", "2", "3"].includes(key)) {
    startLevel(Number(key) - 1);
  } else {
    return;
  }
  draw(performance.now());
});

function toggleSound() {
  sfx.setMuted(!sfx.isMuted());
  els.sound.innerHTML = sfx.isMuted() ? "Sound off <kbd>M</kbd>" : "Sound on <kbd>M</kbd>";
  els.sound.setAttribute("aria-pressed", sfx.isMuted() ? "false" : "true");
  if (!sfx.isMuted()) sfx.clickTick();
}

els.hint.addEventListener("click", useHint);
els.restart.addEventListener("click", () => { sfx.clickTick(); startLevel(state.level); });
els.sound.addEventListener("click", toggleSound);
els.again.addEventListener("click", () => startLevel(state.level));
els.next.addEventListener("click", () => startLevel(state.level + 1, true));

/* ---------------- Loop and screenshot staging ---------------- */

function frame(now) {
  els.time.textContent = fmtTime(elapsedSec());
  draw(now);
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=1&level=0&found=3&score=620&time=74 freezes a
// believable mid-game state so captures are reproducible.
function stageShot() {
  const level = Math.min(SCENES.length - 1, Math.max(0, Number(params.get("level") || 0)));
  startLevel(level);
  const foundCount = Math.min(scene().diffs.length, Math.max(0, Number(params.get("found") || 0)));
  for (let i = 0; i < foundCount; i++) state.found.add(i);
  state.score = Number(params.get("score") || foundCount * 190);
  state.streak = Number(params.get("streak") || Math.min(foundCount, 4));
  state.bestStreak = state.streak;
  state.hintsLeft = Number(params.get("hints") ?? 3);
  state.frozenSec = Number(params.get("time") || 74);
  state.lastFind = null;
  if (params.has("cursor")) {
    state.cursor = { panel: 1, x: 330, y: 250, visible: true };
  }
  if (foundCount === scene().diffs.length) {
    state.won = true;
    els.winTitle.textContent = `${scene().name}, reconciled`;
    els.winStats.textContent =
      `All ${scene().diffs.length} differences found in ${fmtTime(state.frozenSec)} ` +
      `with 1 wrong guess, 1 hint and a best streak of x5. Score ${state.score}.`;
    els.win.hidden = false;
  } else if (foundCount > 0) {
    const d = scene().diffs[foundCount - 1];
    say(`Found: ${d.label}. ${remain()} to go.`);
  }
  syncHud();
  draw(performance.now());
}

if (shotMode) {
  stageShot();
  // Keep redrawing so ring ticks and the hint pulse stay alive in captures,
  // while the clock stays frozen at the staged time.
  const tick = (now) => { els.time.textContent = fmtTime(elapsedSec()); draw(now); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
} else {
  startLevel(0);
  requestAnimationFrame(frame);
}

// Exposed for the headless playtest: scene geometry and live state.
window.__twinLanterns = {
  scenes: SCENES.map((sc) => ({ id: sc.id, name: sc.name, diffs: sc.diffs })),
  panels: PANELS,
  state: () => ({
    level: state.level,
    found: [...state.found],
    remain: remain(),
    score: state.score,
    streak: state.streak,
    mistakes: state.mistakes,
    hintsLeft: state.hintsLeft,
    won: state.won,
  }),
  mark,
  startLevel,
  useHint,
};
