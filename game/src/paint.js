// Shared brushwork for the three painted scenes. Every shape is drawn with
// canvas paths at play time: no image assets, and a fixed seed per scene so
// both twins (and every screenshot) render identically on every machine.

export const PW = 560; // panel width in scene units
export const PH = 470; // panel height in scene units

// Deterministic random source (mulberry32) so decoration never drifts
// between the original and its twin.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sky(c, stops) {
  const g = c.createLinearGradient(0, 0, 0, PH);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(0, 0, PW, PH);
}

export function stars(c, seed, count, maxY) {
  const r = rng(seed);
  for (let i = 0; i < count; i++) {
    const x = r() * PW, y = r() * maxY, s = 0.8 + r() * 1.9;
    c.globalAlpha = 0.35 + r() * 0.65;
    c.fillStyle = "#fff6dd";
    c.beginPath(); c.arc(x, y, s, 0, Math.PI * 2); c.fill();
    if (s > 2.1) {
      c.strokeStyle = "rgba(255,246,221,0.55)"; c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x - s * 3, y); c.lineTo(x + s * 3, y);
      c.moveTo(x, y - s * 3); c.lineTo(x, y + s * 3);
      c.stroke();
    }
  }
  c.globalAlpha = 1;
}

export function cloud(c, x, y, s, col) {
  c.fillStyle = col;
  for (const [dx, dy, r] of [[0, 0, 26], [-30, 6, 18], [30, 7, 20], [-12, -10, 18], [16, -8, 16]]) {
    c.beginPath(); c.ellipse(x + dx * s, y + dy * s, r * s, r * 0.55 * s, 0, 0, Math.PI * 2); c.fill();
  }
}

export function glow(c, x, y, r, col) {
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

// A paper lantern: ribbed oval body, caps, tassel and a warm halo.
export function lantern(c, x, y, r, body, rib) {
  glow(c, x, y, r * 3.1, "rgba(255,190,90,0.34)");
  c.strokeStyle = "rgba(40,24,40,0.85)"; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x, y - r * 1.9); c.lineTo(x, y - r * 1.08); c.stroke();
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.2, x, y, r * 1.25);
  g.addColorStop(0, "#fff3cf"); g.addColorStop(0.45, body); g.addColorStop(1, rib);
  c.fillStyle = g;
  c.beginPath(); c.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = rib; c.lineWidth = 1.1; c.globalAlpha = 0.55;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    c.beginPath(); c.ellipse(x, y, Math.max(2, r * 0.82 * Math.cos(k * 1.35)), r, 0, 0, Math.PI * 2); c.stroke();
  }
  c.globalAlpha = 1;
  c.fillStyle = "#5a3a1e";
  c.fillRect(x - r * 0.34, y - r * 1.14, r * 0.68, r * 0.2);
  c.fillRect(x - r * 0.34, y + r * 0.96, r * 0.68, r * 0.2);
  c.strokeStyle = "#e8b34b"; c.lineWidth = 1.6;
  for (const dx of [-4, 0, 4]) {
    c.beginPath(); c.moveTo(x + dx, y + r * 1.16); c.lineTo(x + dx * 1.5, y + r * 1.62); c.stroke();
  }
}

// A string of lanterns sagging between two points.
export function lanternString(c, x1, y1, x2, y2, n, cols, r, seed) {
  const sag = 26;
  c.strokeStyle = "rgba(30,20,36,0.8)"; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  c.stroke();
  const rand = rng(seed);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    pts.push([x, y + r * 1.55]);
    const [body, rib] = cols[i % cols.length];
    lantern(c, x, y + r * 1.55, r * (0.9 + rand() * 0.2), body, rib);
  }
  return pts;
}

// Triangular bunting flags along a sagging line.
export function bunting(c, x1, y1, x2, y2, cols, skip = -1, recolor = -1, recolorTo = "#fff") {
  const sag = 20;
  c.strokeStyle = "rgba(30,20,36,0.75)"; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  c.stroke();
  const n = 9;
  for (let i = 0; i < n; i++) {
    if (i === skip) continue;
    const t = (i + 0.5) / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    c.fillStyle = i === recolor ? recolorTo : cols[i % cols.length];
    c.beginPath();
    c.moveTo(x - 11, y); c.lineTo(x + 11, y); c.lineTo(x, y + 24);
    c.closePath(); c.fill();
    c.strokeStyle = "rgba(0,0,0,0.18)"; c.lineWidth = 1; c.stroke();
  }
}

// A robed market-goer silhouette with a headscarf or hat.
export function person(c, x, y, s, robe, skin, hat) {
  c.fillStyle = "rgba(0,0,0,0.28)";
  c.beginPath(); c.ellipse(x, y + 2, 17 * s, 4.5 * s, 0, 0, Math.PI * 2); c.fill();
  const g = c.createLinearGradient(x, y - 78 * s, x, y);
  g.addColorStop(0, robe); g.addColorStop(1, shade(robe, -38));
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - 15 * s, y);
  c.quadraticCurveTo(x - 13 * s, y - 44 * s, x - 8 * s, y - 62 * s);
  c.lineTo(x + 8 * s, y - 62 * s);
  c.quadraticCurveTo(x + 13 * s, y - 44 * s, x + 15 * s, y);
  c.closePath(); c.fill();
  c.strokeStyle = shade(robe, -30); c.lineWidth = 5 * s; c.lineCap = "round";
  c.beginPath(); c.moveTo(x - 9 * s, y - 56 * s); c.lineTo(x - 17 * s, y - 30 * s); c.stroke();
  c.beginPath(); c.moveTo(x + 9 * s, y - 56 * s); c.lineTo(x + 17 * s, y - 34 * s); c.stroke();
  c.fillStyle = skin;
  c.beginPath(); c.arc(x, y - 70 * s, 8.5 * s, 0, Math.PI * 2); c.fill();
  c.fillStyle = hat;
  c.beginPath(); c.arc(x, y - 73 * s, 9.5 * s, Math.PI, Math.PI * 2); c.fill();
  c.fillRect(x - 12 * s, y - 74 * s, 24 * s, 3 * s);
  c.fillStyle = "rgba(255,220,150,0.85)";
  c.fillRect(x - 8 * s, y - 40 * s, 16 * s, 3.4 * s);
}

export function crate(c, x, y, w, h, col) {
  c.fillStyle = col; c.fillRect(x, y, w, h);
  c.strokeStyle = shade(col, -42); c.lineWidth = 2;
  c.strokeRect(x + 1, y + 1, w - 2, h - 2);
  c.beginPath();
  c.moveTo(x, y); c.lineTo(x + w, y + h);
  c.moveTo(x + w, y); c.lineTo(x, y + h);
  c.globalAlpha = 0.45; c.stroke(); c.globalAlpha = 1;
  c.fillStyle = shade(col, 22); c.fillRect(x, y, w, 5);
}

export function jar(c, x, y, s, col) {
  const g = c.createLinearGradient(x - 12 * s, y, x + 12 * s, y);
  g.addColorStop(0, shade(col, -30)); g.addColorStop(0.45, shade(col, 34)); g.addColorStop(1, shade(col, -36));
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(x - 6 * s, y - 30 * s);
  c.lineTo(x + 6 * s, y - 30 * s);
  c.quadraticCurveTo(x + 15 * s, y - 18 * s, x + 13 * s, y - 6 * s);
  c.quadraticCurveTo(x + 11 * s, y, x, y);
  c.quadraticCurveTo(x - 11 * s, y, x - 13 * s, y - 6 * s);
  c.quadraticCurveTo(x - 15 * s, y - 18 * s, x - 6 * s, y - 30 * s);
  c.fill();
  c.fillStyle = shade(col, -18);
  c.fillRect(x - 7 * s, y - 34 * s, 14 * s, 5 * s);
  c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(x - 8 * s, y - 22 * s); c.quadraticCurveTo(x - 11 * s, y - 12 * s, x - 8 * s, y - 5 * s); c.stroke();
}

export function barrel(c, x, y, s, col) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x - 13 * s, y - 34 * s);
  c.quadraticCurveTo(x - 17 * s, y - 17 * s, x - 13 * s, y);
  c.lineTo(x + 13 * s, y);
  c.quadraticCurveTo(x + 17 * s, y - 17 * s, x + 13 * s, y - 34 * s);
  c.closePath(); c.fill();
  c.fillStyle = shade(col, 26);
  c.beginPath(); c.ellipse(x, y - 34 * s, 13 * s, 4 * s, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "rgba(40,26,18,0.8)"; c.lineWidth = 2.4 * s;
  for (const dy of [-27, -17, -7]) {
    c.beginPath(); c.moveTo(x - 15 * s, y + dy * s); c.quadraticCurveTo(x, y + (dy + 3) * s, x + 15 * s, y + dy * s); c.stroke();
  }
}

export function flower(c, x, y, s, petal, center) {
  c.strokeStyle = "#2e6b3e"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 3 * s, y - 12 * s, x, y - 22 * s); c.stroke();
  c.fillStyle = "#3d8a4f";
  c.beginPath(); c.ellipse(x - 6 * s, y - 9 * s, 6 * s, 2.6 * s, -0.6, 0, Math.PI * 2); c.fill();
  c.fillStyle = petal;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    c.beginPath();
    c.ellipse(x + Math.cos(a) * 6.5 * s, y - 26 * s + Math.sin(a) * 6.5 * s, 5.4 * s, 3.6 * s, a, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = center;
  c.beginPath(); c.arc(x, y - 26 * s, 4 * s, 0, Math.PI * 2); c.fill();
}

export function tree(c, x, y, s, leaf, trunk = "#4a3220") {
  c.strokeStyle = trunk; c.lineCap = "round";
  c.lineWidth = 9 * s;
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 3 * s, y - 46 * s, x - 8 * s, y - 78 * s); c.stroke();
  c.lineWidth = 5 * s;
  c.beginPath(); c.moveTo(x - 4 * s, y - 52 * s); c.quadraticCurveTo(x - 26 * s, y - 70 * s, x - 38 * s, y - 92 * s); c.stroke();
  c.beginPath(); c.moveTo(x - 5 * s, y - 62 * s); c.quadraticCurveTo(x + 20 * s, y - 78 * s, x + 34 * s, y - 98 * s); c.stroke();
  const blobs = [[0, -112, 42], [-38, -96, 30], [36, -100, 32], [-14, -132, 30], [20, -130, 27]];
  for (const [dx, dy, r] of blobs) {
    const g = c.createRadialGradient(x + (dx - 8) * s, y + (dy - 10) * s, 4, x + dx * s, y + dy * s, r * s);
    g.addColorStop(0, shade(leaf, 42)); g.addColorStop(1, shade(leaf, -34));
    c.fillStyle = g;
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  }
}

export function bird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = "round";
  c.beginPath();
  c.moveTo(x - 13 * s, y);
  c.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y - 1 * s);
  c.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  c.stroke();
}

export function starShape(c, x, y, r, col) {
  c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
}

// Lighten (positive) or darken (negative) a #rrggbb colour.
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt), g = clamp(((n >> 8) & 255) + amt), b = clamp((n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}

export function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
