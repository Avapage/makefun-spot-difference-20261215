// The three painted scenes. Each painter draws the same deterministic
// picture twice; when `twin` is true it applies exactly the seven changes
// listed in that scene's diffs, and nothing else moves. Coordinates are in
// panel units (560 by 470), shared by painting, clicking and hint rings.
import {
  PW, PH, rng, sky, stars, cloud, glow, lantern, lanternString, bunting,
  person, crate, jar, barrel, flower, tree, bird, starShape, shade, roundRect,
} from "./paint.js";

/* ---------------- Scene 1: The Mirrored Market ---------------- */

function paintMarket(c, twin) {
  sky(c, [[0, "#2b1b4d"], [0.42, "#6d2f63"], [0.72, "#c65a4e"], [1, "#3a2340"]]);
  stars(c, 1101, 90, 190);
  // Moon, top right: crescent in the original, full disc in the twin.
  glow(c, 482, 56, 62, "rgba(255,236,190,0.35)");
  c.fillStyle = "#f7e7bd";
  c.beginPath(); c.arc(482, 56, 27, 0, Math.PI * 2); c.fill();
  if (!twin) {
    c.fillStyle = "#3a2560";
    c.beginPath(); c.arc(496, 48, 23, 0, Math.PI * 2); c.fill();
  } else {
    c.fillStyle = "rgba(214,178,110,0.55)";
    for (const [dx, dy, r] of [[-9, -6, 5], [8, 8, 4], [11, -11, 3.4]]) {
      c.beginPath(); c.arc(482 + dx, 56 + dy, r, 0, Math.PI * 2); c.fill();
    }
  }
  cloud(c, 110, 58, 0.9, "rgba(70,44,96,0.85)");
  cloud(c, 330, 40, 0.7, "rgba(84,50,104,0.8)");
  cloud(c, 210, 96, 0.55, "rgba(120,64,104,0.55)");

  // Rooftops and a domed hall behind the stalls, windows lit.
  const r = rng(2202);
  c.fillStyle = "#33204e";
  let bx = -10;
  while (bx < PW) {
    const bw = 52 + r() * 46, bh = 74 + r() * 66;
    c.fillRect(bx, 300 - bh, bw, bh + 70);
    c.beginPath();
    c.moveTo(bx - 4, 300 - bh); c.lineTo(bx + bw / 2, 300 - bh - 22); c.lineTo(bx + bw + 4, 300 - bh);
    c.closePath(); c.fill();
    for (let wy = 300 - bh + 16; wy < 292; wy += 24) {
      for (let wx = bx + 9; wx < bx + bw - 10; wx += 19) {
        if (r() > 0.42) {
          c.fillStyle = r() > 0.3 ? "rgba(255,205,110,0.92)" : "rgba(140,230,220,0.85)";
          c.fillRect(wx, wy, 8, 11);
          c.fillStyle = "#33204e";
        }
      }
    }
    bx += bw + 6;
  }
  c.fillStyle = "#3d2660";
  c.beginPath(); c.arc(280, 236, 58, Math.PI, Math.PI * 2); c.fill();
  c.fillRect(222, 236, 116, 64);
  c.strokeStyle = "#f4b942"; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(280, 178); c.lineTo(280, 160); c.stroke();
  starShape(c, 280, 152, 8, "#ffd97a");
  c.fillStyle = "rgba(255,205,110,0.95)";
  for (const wx of [244, 270, 296]) { roundRect(c, wx, 252, 13, 26, 6); c.fill(); }

  // Plaza ground with cobble arcs and lantern reflections.
  const gnd = c.createLinearGradient(0, 356, 0, PH);
  gnd.addColorStop(0, "#5a3450"); gnd.addColorStop(1, "#2e1c3c");
  c.fillStyle = gnd; c.fillRect(0, 356, PW, PH - 356);
  c.strokeStyle = "rgba(255,205,150,0.16)"; c.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    c.beginPath(); c.ellipse(280, 356 + i * 22, 90 + i * 62, 13 + i * 5, 0, 0.15, Math.PI - 0.15); c.stroke();
  }
  for (const [x, col] of [[90, "rgba(255,150,90,0.20)"], [280, "rgba(255,200,110,0.22)"], [470, "rgba(120,230,220,0.16)"]]) {
    glow(c, x, 424, 74, col);
  }

  // Lantern strings; the centre lantern changes colour in the twin.
  lanternString(c, 6, 74, 238, 58, 4, [["#e8556d", "#9c2b44"], ["#f4a742", "#b96a1e"], ["#2fbfae", "#17776e"]], 15, 3303);
  lanternString(c, 322, 58, 554, 74, 4, [["#f4a742", "#b96a1e"], ["#e8556d", "#9c2b44"], ["#8a6fe8", "#5038a8"]], 15, 4404);
  lantern(c, 280, 108, 21, twin ? "#2fd4c4" : "#e83e5c", twin ? "#128a7e" : "#9c1f3c");

  // Bunting across the square; one flag vanishes in the twin.
  bunting(c, 16, 140, 544, 140, ["#f4b942", "#e8556d", "#2fbfae", "#8a6fe8"], twin ? 1 : -1);

  // Left stall: striped awning (stripes swap hue in the twin), goods below.
  stall(c, 26, 196, 196, twin ? "#1f8a80" : "#c93a54", "#f7ead2", 5505);
  // Right stall with a hanging sign whose emblem changes.
  stall(c, 338, 196, 196, "#6d4fc2", "#f2dfba", 6606);
  c.strokeStyle = "#2c1c34"; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(436, 196); c.lineTo(436, 214); c.stroke();
  c.fillStyle = "#7a4a24"; roundRect(c, 410, 214, 52, 44, 7); c.fill();
  c.strokeStyle = "#f4b942"; c.lineWidth = 2; roundRect(c, 414, 218, 44, 36, 5); c.stroke();
  if (twin) {
    c.fillStyle = "#ffd97a";
    c.beginPath(); c.arc(436, 236, 12, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#7a4a24";
    c.beginPath(); c.arc(443, 231, 10, 0, Math.PI * 2); c.fill();
  } else {
    starShape(c, 436, 236, 14, "#ffd97a");
  }

  // Centre fountain silhouette between the stalls.
  c.fillStyle = "#402a5e";
  c.beginPath(); c.ellipse(280, 352, 62, 15, 0, 0, Math.PI * 2); c.fill();
  c.fillRect(272, 306, 16, 42);
  c.beginPath(); c.ellipse(280, 306, 30, 8, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "rgba(150,230,235,0.75)"; c.lineWidth = 2.2;
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(280, 292);
    c.quadraticCurveTo(280 + s * 34, 306, 280 + s * 46, 344); c.stroke();
  }
  glow(c, 280, 300, 40, "rgba(120,220,230,0.22)");

  // Market-goers.
  person(c, 150, 398, 0.92, "#2f7f8f", "#c98a5e", "#f4b942");
  person(c, 196, 410, 0.8, "#a83a5c", "#8a5a3c", "#f7ead2");
  person(c, 372, 404, 0.88, "#4a6fc2", "#e0aa7e", "#e8556d");
  person(c, 318, 418, 0.72, "#3d8a4f", "#c98a5e", "#2fbfae");
  // A child pointing at the lanterns.
  person(c, 246, 426, 0.55, "#e8862e", "#e0aa7e", "#6d4fc2");

  // Foreground crates, jars and barrels.
  crate(c, 30, 404, 54, 44, "#8a5a30");
  crate(c, 44, 368, 44, 38, "#9c6a38");
  jar(c, 118, 448, 1.05, "#2f7f8f");
  jar(c, 150, 450, 0.85, "#c93a54");
  jar(c, 178, 448, 0.95, "#e8a33d");
  if (twin) jar(c, 210, 450, 0.9, "#3d6fe8"); // the extra blue jar
  barrel(c, 500, 452, 1.05, "#7a4a24");
  barrel(c, 532, 446, 0.85, "#8a5a30");
  crate(c, 430, 408, 58, 42, "#8a5a30");
  crate(c, 442, 374, 44, 36, "#9c6a38");
  // The cat that only sits on the crates in the original.
  if (!twin) cat(c, 464, 374);
  // Potted herbs flanking the fountain.
  for (const x of [206, 354]) {
    c.fillStyle = "#a85a34";
    c.beginPath(); c.moveTo(x - 13, 428); c.lineTo(x + 13, 428); c.lineTo(x + 9, 452); c.lineTo(x - 9, 452); c.closePath(); c.fill();
    c.strokeStyle = "#3d8a4f"; c.lineWidth = 2.6; c.lineCap = "round";
    for (const dx of [-9, -4, 0, 5, 10]) {
      c.beginPath(); c.moveTo(x, 430); c.quadraticCurveTo(x + dx, 414, x + dx * 1.7, 402 + Math.abs(dx)); c.stroke();
    }
  }
}

function stall(c, x, y, w, stripe, cream, seed) {
  const r = rng(seed);
  // Posts and counter.
  c.fillStyle = "#4a2e1c";
  c.fillRect(x + 4, y, 7, 150); c.fillRect(x + w - 11, y, 7, 150);
  c.fillStyle = "#6d4426"; c.fillRect(x, y + 104, w, 14);
  c.fillStyle = "#55341e"; c.fillRect(x + 6, y + 118, w - 12, 34);
  c.strokeStyle = "rgba(0,0,0,0.3)"; c.lineWidth = 1.4;
  for (let px = x + 22; px < x + w - 8; px += 22) {
    c.beginPath(); c.moveTo(px, y + 120); c.lineTo(px, y + 150); c.stroke();
  }
  // Striped awning with a scalloped hem.
  const aw = 34;
  for (let i = 0; i < 8; i++) {
    c.fillStyle = i % 2 === 0 ? stripe : cream;
    const sx = x - 8 + (i * (w + 16)) / 8;
    c.beginPath();
    c.moveTo(sx, y - 26); c.lineTo(sx + (w + 16) / 8, y - 26);
    c.lineTo(sx + (w + 16) / 8 + 7, y + 12); c.lineTo(sx + 7, y + 12);
    c.closePath(); c.fill();
    c.beginPath(); c.arc(sx + (w + 16) / 16 + 7, y + 12, (w + 16) / 16, 0, Math.PI); c.fill();
  }
  c.fillStyle = shade(stripe, -26); c.fillRect(x - 10, y - 30, w + 20, 6);
  // Hanging bulbs under the awning.
  for (let i = 0; i < 5; i++) {
    const bx = x + 22 + i * ((w - 44) / 4);
    glow(c, bx, y + 30, 17, "rgba(255,205,110,0.4)");
    c.fillStyle = "#ffe3a0";
    c.beginPath(); c.arc(bx, y + 30, 4, 0, Math.PI * 2); c.fill();
  }
  // Goods: fruit piles, bread, cloth bolts and bottles on the counter.
  const goods = ["#e8556d", "#f4a742", "#7ac74f", "#8a6fe8", "#2fbfae"];
  for (let pile = 0; pile < 3; pile++) {
    const px = x + 34 + pile * ((w - 68) / 2);
    c.fillStyle = "#8a5a30";
    c.beginPath(); c.moveTo(px - 26, y + 104); c.lineTo(px + 26, y + 104); c.lineTo(px + 19, y + 88); c.lineTo(px - 19, y + 88); c.closePath(); c.fill();
    for (let i = 0; i < 9; i++) {
      c.fillStyle = goods[(pile + i) % goods.length];
      c.beginPath();
      c.arc(px - 16 + (i % 3) * 16 + r() * 4, y + 86 - Math.floor(i / 3) * 12, 8, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.35)";
      c.beginPath(); c.arc(px - 19 + (i % 3) * 16, y + 83 - Math.floor(i / 3) * 12, 2.6, 0, Math.PI * 2); c.fill();
    }
  }
  for (let i = 0; i < 4; i++) {
    jar(c, x + 24 + i * 17, y + 66, 0.52, goods[(i + 2) % goods.length]);
  }
  for (let i = 0; i < 3; i++) {
    c.fillStyle = goods[(i + 1) % goods.length];
    roundRect(c, x + w - 58, y + 44 + i * 13, 42, 10, 5); c.fill();
  }
}

function cat(c, x, y) {
  c.fillStyle = "#241a30";
  c.beginPath(); c.ellipse(x, y - 12, 17, 12, 0, 0, Math.PI * 2); c.fill(); // haunch
  c.beginPath(); c.arc(x + 13, y - 26, 9.5, 0, Math.PI * 2); c.fill(); // head
  for (const dx of [6, 18]) { // ears
    c.beginPath(); c.moveTo(x + dx, y - 33); c.lineTo(x + dx + 3, y - 43); c.lineTo(x + dx + 7, y - 33); c.closePath(); c.fill();
  }
  c.strokeStyle = "#241a30"; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.moveTo(x - 15, y - 8); c.quadraticCurveTo(x - 30, y - 16, x - 26, y - 34); c.stroke(); // tail
  c.fillStyle = "#ffd97a";
  c.beginPath(); c.arc(x + 16, y - 27, 1.8, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.arc(x + 21, y - 27, 1.8, 0, Math.PI * 2); c.fill();
}

/* ---------------- Scene 2: Harbor at Dawn ---------------- */

function paintHarbor(c, twin) {
  sky(c, [[0, "#7fb2d9"], [0.4, "#c9c8e8"], [0.68, "#f6c39a"], [0.8, "#f9d9a8"], [1, "#2e6b8a"]]);
  stars(c, 7707, 26, 90);
  // Low sun and its glitter path.
  glow(c, 196, 300, 120, "rgba(255,205,130,0.55)");
  c.fillStyle = "#fff0c8";
  c.beginPath(); c.arc(196, 300, 34, 0, Math.PI * 2); c.fill();
  cloud(c, 96, 66, 1.0, "rgba(255,240,230,0.85)");
  cloud(c, 360, 48, 0.8, "rgba(255,236,228,0.8)");
  cloud(c, 470, 104, 0.6, "rgba(246,205,200,0.75)");
  cloud(c, 250, 128, 0.55, "rgba(255,240,230,0.6)");
  // Gulls; one of them is missing in the twin.
  bird(c, 70, 120, 1.0, "#3a4a66");
  if (!twin) bird(c, 118, 82, 1.25, "#2e3c56");
  bird(c, 168, 104, 0.85, "#3a4a66");
  bird(c, 318, 74, 1.0, "#2e3c56");
  bird(c, 402, 140, 0.8, "#3a4a66");

  // Headland and the lighthouse on its rock.
  c.fillStyle = "#5a6b8a";
  c.beginPath();
  c.moveTo(356, 318); c.quadraticCurveTo(440, 262, 560, 282); c.lineTo(560, 340); c.lineTo(356, 340);
  c.closePath(); c.fill();
  c.fillStyle = "#48587a";
  c.beginPath(); c.ellipse(482, 330, 62, 20, 0, 0, Math.PI * 2); c.fill();
  lighthouse(c, 482, 322, twin);
  // Keeper's cottage with lit windows; one window goes dark in the twin.
  cottage(c, 104, 318, twin);
  tree(c, 196, 330, 0.62, "#3f7a52");
  tree(c, 40, 336, 0.5, "#356b47");

  // Sea.
  const sea = c.createLinearGradient(0, 318, 0, PH);
  sea.addColorStop(0, "#7fb8c9"); sea.addColorStop(0.35, "#3d87a8"); sea.addColorStop(1, "#1f5570");
  c.fillStyle = sea; c.fillRect(0, 318, PW, PH - 318);
  const r = rng(8808);
  c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 2; c.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const x = r() * PW, y = 330 + r() * 128, w = 12 + r() * 30;
    c.globalAlpha = 0.25 + r() * 0.5;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y - 3.5, x + w, y); c.stroke();
  }
  c.globalAlpha = 1;
  // Sun glitter.
  for (let i = 0; i < 26; i++) {
    const y = 332 + i * 5.2, w = 14 + r() * (30 + i * 2.4);
    c.fillStyle = `rgba(255,224,150,${0.5 - i * 0.014})`;
    roundRect(c, 196 - w / 2 + (r() - 0.5) * 26, y, w, 3.2, 1.6); c.fill();
  }

  // The big sailboat at anchor; emblem and pennant both change.
  sailboat(c, 262, 356, 1.0, twin);
  // A small rowboat with a fisher.
  rowboat(c, 118, 402, 0.8);
  // Buoy bobbing right of centre; its colour changes.
  buoy(c, 408, 388, twin ? "#2fbfae" : "#e83e5c");
  buoy(c, 330, 428, "#f4a742");

  // Pier in the foreground with posts, rope, crates and barrels.
  c.fillStyle = "#6d4a2c";
  c.beginPath();
  c.moveTo(0, 470); c.lineTo(0, 424); c.lineTo(300, 404); c.lineTo(340, 470);
  c.closePath(); c.fill();
  c.strokeStyle = "rgba(40,24,12,0.55)"; c.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    c.beginPath(); c.moveTo(0, 430 + i * 7); c.lineTo(306 - i * 4, 410 + i * 9); c.stroke();
  }
  for (const [x, y] of [[26, 428], [120, 420], [214, 413], [292, 408]]) {
    c.fillStyle = "#4a2e1c"; c.fillRect(x, y - 26, 9, 40);
    c.fillStyle = "#6d4a2c"; c.beginPath(); c.arc(x + 4.5, y - 27, 6, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = "rgba(240,220,190,0.85)"; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(30, 404); c.quadraticCurveTo(74, 420, 124, 396); c.stroke();
  c.beginPath(); c.moveTo(124, 396); c.quadraticCurveTo(170, 410, 218, 389); c.stroke();
  crate(c, 238, 414, 46, 36, "#8a5a30");
  crate(c, 252, 384, 36, 30, "#9c6a38");
  barrel(c, 52, 452, 1.0, "#7a4a24");
  if (twin) barrel(c, 92, 456, 0.92, "#8a5a30"); // the extra barrel
  // Fisher mending a net on the pier.
  person(c, 168, 438, 0.78, "#31597a", "#c98a5e", "#f4b942");
  c.strokeStyle = "rgba(240,230,210,0.7)"; c.lineWidth = 1.3;
  for (let i = 0; i < 5; i++) {
    c.beginPath(); c.moveTo(186 + i * 9, 404); c.lineTo(192 + i * 9, 436); c.stroke();
    c.beginPath(); c.moveTo(184, 408 + i * 7); c.lineTo(228, 404 + i * 7); c.stroke();
  }
  // Lobster pots and coiled rope.
  c.strokeStyle = "#3a2a1a"; c.lineWidth = 2.4;
  c.beginPath(); c.arc(300, 448, 17, Math.PI, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(283, 448); c.lineTo(317, 448); c.stroke();
  c.strokeStyle = "#d9c49a";
  for (const rad of [13, 9, 5]) { c.beginPath(); c.ellipse(140, 456, rad, rad * 0.42, 0, 0, Math.PI * 2); c.stroke(); }
}

function lighthouse(c, x, baseY, twin) {
  // Light beam sweeping left.
  const beam = c.createLinearGradient(x, baseY - 196, x - 240, baseY - 150);
  beam.addColorStop(0, "rgba(255,240,190,0.5)"); beam.addColorStop(1, "rgba(255,240,190,0)");
  c.fillStyle = beam;
  c.beginPath();
  c.moveTo(x - 8, baseY - 204); c.lineTo(x - 250, baseY - 168); c.lineTo(x - 250, baseY - 116); c.lineTo(x - 8, baseY - 188);
  c.closePath(); c.fill();
  // Tapered tower with bands; the band colour changes in the twin.
  const band = twin ? "#1f8a80" : "#c93a54";
  for (let i = 0; i < 5; i++) {
    const y0 = baseY - i * 34, y1 = y0 - 34;
    const w0 = 30 - i * 2.2, w1 = 30 - (i + 1) * 2.2;
    c.fillStyle = i % 2 === 0 ? "#f7f1e2" : band;
    c.beginPath();
    c.moveTo(x - w0, y0); c.lineTo(x + w0, y0); c.lineTo(x + w1, y1); c.lineTo(x - w1, y1);
    c.closePath(); c.fill();
  }
  c.fillStyle = "#33415e";
  c.fillRect(x - 24, baseY - 182, 48, 10); // gallery
  c.strokeStyle = "#33415e"; c.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    c.beginPath(); c.moveTo(x + i * 7, baseY - 182); c.lineTo(x + i * 7, baseY - 194); c.stroke();
  }
  glow(c, x, baseY - 196, 46, "rgba(255,236,170,0.65)");
  c.fillStyle = "#ffe9a8"; c.fillRect(x - 13, baseY - 208, 26, 24);
  c.strokeStyle = "#33415e"; c.lineWidth = 2.4; c.strokeRect(x - 13, baseY - 208, 26, 24);
  c.fillStyle = "#c93a54";
  c.beginPath(); c.moveTo(x - 19, baseY - 208); c.lineTo(x, baseY - 232); c.lineTo(x + 19, baseY - 208); c.closePath(); c.fill();
  // Door and two windows.
  c.fillStyle = "#33415e"; roundRect(c, x - 7, baseY - 30, 14, 30, 6); c.fill();
  c.fillStyle = "#ffd97a";
  c.fillRect(x - 5, baseY - 96, 10, 13);
  c.fillRect(x - 5, baseY - 150, 10, 13);
}

function cottage(c, x, baseY, twin) {
  c.fillStyle = "#f2e4c8"; c.fillRect(x - 52, baseY - 58, 104, 58);
  c.fillStyle = "#a84a3a";
  c.beginPath();
  c.moveTo(x - 62, baseY - 56); c.lineTo(x, baseY - 96); c.lineTo(x + 62, baseY - 56);
  c.closePath(); c.fill();
  c.strokeStyle = "rgba(90,40,30,0.5)"; c.lineWidth = 1.6;
  for (let i = 1; i < 4; i++) {
    c.beginPath();
    c.moveTo(x - 62 + i * 8, baseY - 56 - i * 2); c.lineTo(x + i * 4, baseY - 96 + i * 9);
    c.stroke();
  }
  c.fillStyle = "#8a7a68"; c.fillRect(x + 30, baseY - 92, 13, 26); // chimney
  c.fillStyle = "rgba(255,255,255,0.75)";
  for (const [dx, dy, r] of [[36, -102, 7], [44, -114, 9], [55, -124, 11]]) {
    c.beginPath(); c.arc(x + dx, baseY + dy, r, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = "#5a3a24"; roundRect(c, x - 10, baseY - 40, 20, 40, 8); c.fill();
  c.fillStyle = "#ffd97a"; c.beginPath(); c.arc(x + 5, baseY - 20, 2.2, 0, Math.PI * 2); c.fill();
  // Windows: three lit in the original, the left one dark in the twin.
  const wins = [[-38, -46], [24, -46], [-38, -22]];
  wins.forEach(([dx, dy], i) => {
    const lit = !(twin && i === 0);
    c.fillStyle = lit ? "#ffd97a" : "#3a4a66";
    c.fillRect(x + dx, baseY + dy, 16, 16);
    c.strokeStyle = "#5a3a24"; c.lineWidth = 2; c.strokeRect(x + dx, baseY + dy, 16, 16);
    c.beginPath();
    c.moveTo(x + dx + 8, baseY + dy); c.lineTo(x + dx + 8, baseY + dy + 16);
    c.moveTo(x + dx, baseY + dy + 8); c.lineTo(x + dx + 16, baseY + dy + 8);
    c.stroke();
    if (lit) glow(c, x + dx + 8, baseY + dy + 8, 20, "rgba(255,205,110,0.35)");
  });
  // Flower boxes and a fence.
  c.fillStyle = "#7a4a24"; c.fillRect(x - 42, baseY - 4, 88, 7);
  const r = rng(9909);
  for (let i = 0; i < 12; i++) {
    c.fillStyle = ["#e8556d", "#f4b942", "#ffffff"][i % 3];
    c.beginPath(); c.arc(x - 38 + i * 7 + r() * 3, baseY - 8 - r() * 4, 3.2, 0, Math.PI * 2); c.fill();
  }
}

function sailboat(c, x, y, s, twin) {
  // Reflection.
  c.fillStyle = "rgba(255,255,255,0.18)";
  c.beginPath(); c.ellipse(x, y + 26 * s, 66 * s, 9 * s, 0, 0, Math.PI * 2); c.fill();
  // Hull.
  const hull = c.createLinearGradient(x, y - 6 * s, x, y + 22 * s);
  hull.addColorStop(0, "#8a4a34"); hull.addColorStop(1, "#5a2e20");
  c.fillStyle = hull;
  c.beginPath();
  c.moveTo(x - 72 * s, y - 8 * s); c.lineTo(x + 72 * s, y - 8 * s);
  c.quadraticCurveTo(x + 52 * s, y + 20 * s, x, y + 22 * s);
  c.quadraticCurveTo(x - 52 * s, y + 20 * s, x - 72 * s, y - 8 * s);
  c.fill();
  c.fillStyle = "#f4b942"; c.fillRect(x - 72 * s, y - 13 * s, 144 * s, 6 * s);
  c.fillStyle = "#fff6e0";
  for (let i = -2; i <= 2; i++) {
    c.beginPath(); c.arc(x + i * 26 * s, y + 4 * s, 4.4 * s, 0, Math.PI * 2); c.fill();
  }
  // Mast, boom and rigging.
  c.strokeStyle = "#4a3220"; c.lineWidth = 4.4 * s; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, y - 10 * s); c.lineTo(x, y - 238 * s); c.stroke();
  c.lineWidth = 3.4 * s;
  c.beginPath(); c.moveTo(x, y - 22 * s); c.lineTo(x + 64 * s, y - 30 * s); c.stroke();
  c.strokeStyle = "rgba(40,40,60,0.65)"; c.lineWidth = 1.5 * s;
  c.beginPath(); c.moveTo(x, y - 236 * s); c.lineTo(x - 70 * s, y - 10 * s); c.stroke();
  c.beginPath(); c.moveTo(x, y - 236 * s); c.lineTo(x + 70 * s, y - 10 * s); c.stroke();
  // Pennant at the masthead: crimson in the original, gold in the twin.
  c.fillStyle = twin ? "#f4b942" : "#e83e5c";
  c.beginPath();
  c.moveTo(x, y - 238 * s); c.lineTo(x + 34 * s, y - 230 * s); c.lineTo(x, y - 220 * s);
  c.closePath(); c.fill();
  // Main sail with a painted emblem that changes shape.
  const sail = c.createLinearGradient(x, y - 230 * s, x + 66 * s, y - 30 * s);
  sail.addColorStop(0, "#fffaf0"); sail.addColorStop(1, "#f0dcbc");
  c.fillStyle = sail;
  c.beginPath();
  c.moveTo(x + 5 * s, y - 228 * s);
  c.quadraticCurveTo(x + 58 * s, y - 130 * s, x + 62 * s, y - 34 * s);
  c.lineTo(x + 5 * s, y - 28 * s);
  c.closePath(); c.fill();
  c.strokeStyle = "rgba(150,120,80,0.5)"; c.lineWidth = 1.4 * s; c.stroke();
  if (twin) {
    c.fillStyle = "#1f8a80";
    c.beginPath();
    c.moveTo(x + 30 * s, y - 158 * s); c.lineTo(x + 48 * s, y - 124 * s); c.lineTo(x + 13 * s, y - 124 * s);
    c.closePath(); c.fill();
  } else {
    c.fillStyle = "#c93a54";
    c.beginPath(); c.arc(x + 30 * s, y - 140 * s, 17 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fffaf0";
    c.beginPath(); c.arc(x + 30 * s, y - 140 * s, 9 * s, 0, Math.PI * 2); c.fill();
  }
  // Jib.
  c.fillStyle = "#f6e8ce";
  c.beginPath();
  c.moveTo(x - 5 * s, y - 220 * s);
  c.quadraticCurveTo(x - 44 * s, y - 130 * s, x - 62 * s, y - 24 * s);
  c.lineTo(x - 5 * s, y - 28 * s);
  c.closePath(); c.fill();
  c.strokeStyle = "rgba(150,120,80,0.5)"; c.stroke();
  c.strokeStyle = "rgba(201,58,84,0.8)"; c.lineWidth = 3 * s;
  c.beginPath(); c.moveTo(x - 58 * s, y - 34 * s); c.quadraticCurveTo(x - 30 * s, y - 44 * s, x - 6 * s, y - 40 * s); c.stroke();
}

function rowboat(c, x, y, s) {
  c.fillStyle = "rgba(255,255,255,0.16)";
  c.beginPath(); c.ellipse(x, y + 16 * s, 46 * s, 7 * s, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#2f6b7a";
  c.beginPath();
  c.moveTo(x - 48 * s, y - 6 * s); c.lineTo(x + 48 * s, y - 6 * s);
  c.quadraticCurveTo(x + 34 * s, y + 16 * s, x, y + 17 * s);
  c.quadraticCurveTo(x - 34 * s, y + 16 * s, x - 48 * s, y - 6 * s);
  c.fill();
  c.fillStyle = "#f2e4c8"; c.fillRect(x - 48 * s, y - 10 * s, 96 * s, 5 * s);
  person(c, x - 8 * s, y - 4 * s, 0.62 * s, "#c96a2e", "#8a5a3c", "#31597a");
  c.strokeStyle = "#6d4a2c"; c.lineWidth = 3.4 * s; c.lineCap = "round";
  c.beginPath(); c.moveTo(x + 2 * s, y - 30 * s); c.lineTo(x + 40 * s, y + 12 * s); c.stroke();
  c.fillStyle = "#8a5a30";
  c.beginPath(); c.ellipse(x + 44 * s, y + 15 * s, 9 * s, 4 * s, 0.7, 0, Math.PI * 2); c.fill();
}

function buoy(c, x, y, col) {
  c.fillStyle = "rgba(255,255,255,0.35)";
  c.beginPath(); c.ellipse(x, y + 12, 24, 5.5, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(x - 14, y + 10); c.quadraticCurveTo(x - 15, y - 12, x, y - 20);
  c.quadraticCurveTo(x + 15, y - 12, x + 14, y + 10);
  c.closePath(); c.fill();
  c.fillStyle = "#ffffff"; c.fillRect(x - 14.5, y - 4, 29, 7);
  c.strokeStyle = "#33415e"; c.lineWidth = 2.4;
  c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x, y - 30); c.stroke();
  c.fillStyle = "#ffd97a";
  c.beginPath(); c.arc(x, y - 33, 4, 0, Math.PI * 2); c.fill();
}

/* ---------------- Scene 3: The Glass Garden ---------------- */

function paintGarden(c, twin) {
  sky(c, [[0, "#a8d8e8"], [0.45, "#d8ecd8"], [0.75, "#f6ecc8"], [1, "#7ab87a"]]);
  glow(c, 84, 62, 84, "rgba(255,236,170,0.6)");
  c.fillStyle = "#fff3c8";
  c.beginPath(); c.arc(84, 62, 28, 0, Math.PI * 2); c.fill();
  cloud(c, 220, 54, 0.85, "rgba(255,255,255,0.9)");
  cloud(c, 452, 74, 0.95, "rgba(255,255,255,0.85)");
  cloud(c, 356, 118, 0.55, "rgba(255,255,255,0.65)");
  bird(c, 150, 110, 0.9, "#4a6b7a");
  bird(c, 486, 140, 0.8, "#4a6b7a");
  // Butterfly near the left tree: violet wings, orange in the twin.
  butterfly(c, 150, 164, 1.15, twin ? "#f08a2e" : "#8a6fe8");
  butterfly(c, 404, 196, 0.8, "#e8558a");
  butterfly(c, 320, 120, 0.65, "#2fbfae");

  // Glasshouse dome behind the fountain.
  glasshouse(c, 280, 330, twin);
  tree(c, 58, 348, 0.95, "#3d8a4f");
  tree(c, 506, 352, 0.9, "#357a45");
  tree(c, 140, 330, 0.6, "#4a9a58");
  tree(c, 428, 326, 0.58, "#4a9a58");

  // Lawn with mowing stripes.
  const lawn = c.createLinearGradient(0, 330, 0, PH);
  lawn.addColorStop(0, "#6db86a"); lawn.addColorStop(1, "#3d7a45");
  c.fillStyle = lawn; c.fillRect(0, 330, PW, PH - 330);
  c.fillStyle = "rgba(255,255,255,0.07)";
  for (let i = 0; i < 7; i += 2) {
    c.beginPath();
    c.moveTo(i * 80, 330); c.lineTo(i * 80 + 80, 330); c.lineTo(i * 80 + 130, PH); c.lineTo(i * 80 - 50, PH);
    c.closePath(); c.fill();
  }
  // Stone path to the fountain.
  c.fillStyle = "#e4d6b8";
  for (let i = 0; i < 5; i++) {
    const y = 452 - i * 22, w = 74 - i * 9;
    c.beginPath(); c.ellipse(280, y, w / 2, 9 - i * 0.7, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(140,120,90,0.5)"; c.lineWidth = 1.4; c.stroke();
  }

  // Hedges and topiary cones.
  for (const [x, w] of [[16, 150], [394, 150]]) {
    const g = c.createLinearGradient(0, 318, 0, 356);
    g.addColorStop(0, "#4a9a58"); g.addColorStop(1, "#2e6b3e");
    c.fillStyle = g; roundRect(c, x, 318, w, 38, 18); c.fill();
    const r = rng(x * 7 + 13);
    c.fillStyle = "rgba(255,255,255,0.16)";
    for (let i = 0; i < 26; i++) {
      c.beginPath(); c.arc(x + 10 + r() * (w - 20), 326 + r() * 16, 2.4, 0, Math.PI * 2); c.fill();
    }
  }
  for (const x of [196, 364]) {
    const g = c.createLinearGradient(x - 22, 0, x + 22, 0);
    g.addColorStop(0, "#2e6b3e"); g.addColorStop(0.5, "#57b06a"); g.addColorStop(1, "#2e6b3e");
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x, 258); c.lineTo(x + 24, 340); c.lineTo(x - 24, 340); c.closePath(); c.fill();
    c.fillStyle = "#a85a34"; c.fillRect(x - 16, 340, 32, 18);
  }

  // Birdhouse on its pole; the roof colour changes.
  c.fillStyle = "#6d4a2c"; c.fillRect(70, 252, 6, 96);
  c.fillStyle = "#f2e4c8"; c.fillRect(52, 214, 42, 40);
  c.fillStyle = twin ? "#1f8a80" : "#c93a54";
  c.beginPath(); c.moveTo(46, 216); c.lineTo(73, 190); c.lineTo(100, 216); c.closePath(); c.fill();
  c.fillStyle = "#33415e";
  c.beginPath(); c.arc(73, 232, 8, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#6d4a2c"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(62, 248); c.lineTo(84, 248); c.stroke();
  bird(c, 73, 244, 0.55, "#c96a2e");

  // Telescope on the right lawn; its tube changes colour and tilt.
  telescope(c, 452, 330, twin);

  // Fountain at the centre; one water arc dries up in the twin.
  fountain(c, 280, 392, twin);

  // Flower beds: the left bed blooms crimson, violet in the twin.
  flowerBed(c, 26, 452, 168, twin ? "#8a4fe8" : "#e83e5c", 1212);
  flowerBed(c, 366, 452, 168, "#f4a742", 1313);
  // Bench, watering can and lamp posts.
  bench(c, 128, 372);
  wateringCan(c, 392, 420);
  lampPost(c, 36, 392);
  lampPost(c, 524, 392);
  // The extra potted fern that only the twin has.
  if (twin) pottedFern(c, 494, 446);
  pottedFern(c, 66, 446);
  // Gardener with a wheelbarrow of blooms.
  person(c, 348, 420, 0.72, "#3d7a8f", "#c98a5e", "#e8d9a8");
}

function glasshouse(c, cx, baseY, twin) {
  // Glass dome with ribs and a finial star that changes colour.
  const g = c.createLinearGradient(cx - 150, baseY - 240, cx + 150, baseY);
  g.addColorStop(0, "rgba(200,238,245,0.85)");
  g.addColorStop(0.5, "rgba(150,215,225,0.55)");
  g.addColorStop(1, "rgba(110,190,205,0.75)");
  c.fillStyle = g;
  c.beginPath(); c.arc(cx, baseY - 60, 148, Math.PI, Math.PI * 2); c.closePath(); c.fill();
  c.fillRect(cx - 148, baseY - 60, 296, 60);
  // Plants silhouetted inside the glass.
  c.fillStyle = "rgba(46,107,62,0.55)";
  for (const [dx, h] of [[-104, 92], [-58, 128], [0, 150], [62, 120], [108, 88]]) {
    c.beginPath(); c.ellipse(cx + dx, baseY - h / 2, 26, h / 2, 0, 0, Math.PI * 2); c.fill();
  }
  c.strokeStyle = "rgba(70,120,130,0.85)"; c.lineWidth = 2.6;
  c.beginPath(); c.arc(cx, baseY - 60, 148, Math.PI, Math.PI * 2); c.stroke();
  for (const k of [-0.72, -0.45, -0.2, 0, 0.2, 0.45, 0.72]) {
    c.beginPath();
    c.moveTo(cx + Math.sin(k) * 148, baseY - 60 - Math.cos(k) * 148);
    c.quadraticCurveTo(cx + Math.sin(k) * 90, baseY - 150, cx, baseY - 208);
    c.stroke();
  }
  for (const rad of [52, 96, 132]) {
    c.beginPath(); c.arc(cx, baseY - 60, rad, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
  }
  c.strokeRect(cx - 148, baseY - 60, 296, 60);
  for (let i = 1; i < 6; i++) {
    c.beginPath(); c.moveTo(cx - 148 + i * 49.3, baseY - 60); c.lineTo(cx - 148 + i * 49.3, baseY); c.stroke();
  }
  // Door arch and finial.
  c.fillStyle = "rgba(240,250,248,0.9)";
  c.beginPath();
  c.moveTo(cx - 24, baseY); c.lineTo(cx - 24, baseY - 52);
  c.arc(cx, baseY - 52, 24, Math.PI, Math.PI * 2);
  c.lineTo(cx + 24, baseY); c.closePath(); c.fill();
  c.strokeStyle = "rgba(70,120,130,0.9)"; c.stroke();
  c.strokeStyle = "#8a6a34"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cx, baseY - 208); c.lineTo(cx, baseY - 228); c.stroke();
  starShape(c, cx, baseY - 240, 13, twin ? "#e83e5c" : "#f4b942");
  glow(c, cx, baseY - 240, 30, twin ? "rgba(232,62,92,0.35)" : "rgba(244,185,66,0.4)");
}

function fountain(c, cx, baseY, twin) {
  c.fillStyle = "rgba(0,0,0,0.2)";
  c.beginPath(); c.ellipse(cx, baseY + 8, 84, 12, 0, 0, Math.PI * 2); c.fill();
  // Basin.
  const stone = c.createLinearGradient(cx - 80, 0, cx + 80, 0);
  stone.addColorStop(0, "#9aa4ae"); stone.addColorStop(0.5, "#cfd8de"); stone.addColorStop(1, "#8a949e");
  c.fillStyle = stone;
  c.beginPath();
  c.moveTo(cx - 80, baseY - 26); c.lineTo(cx + 80, baseY - 26);
  c.quadraticCurveTo(cx + 66, baseY + 8, cx, baseY + 10);
  c.quadraticCurveTo(cx - 66, baseY + 8, cx - 80, baseY - 26);
  c.fill();
  c.fillStyle = "#5ab8d9";
  c.beginPath(); c.ellipse(cx, baseY - 26, 80, 13, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "rgba(255,255,255,0.55)";
  c.beginPath(); c.ellipse(cx - 26, baseY - 29, 30, 5, -0.1, 0, Math.PI * 2); c.fill();
  // Pedestal and upper bowl.
  c.fillStyle = stone; c.fillRect(cx - 10, baseY - 86, 20, 62);
  c.beginPath();
  c.moveTo(cx - 42, baseY - 96); c.lineTo(cx + 42, baseY - 96);
  c.quadraticCurveTo(cx + 30, baseY - 76, cx, baseY - 74);
  c.quadraticCurveTo(cx - 30, baseY - 76, cx - 42, baseY - 96);
  c.fill();
  c.fillStyle = "#5ab8d9";
  c.beginPath(); c.ellipse(cx, baseY - 96, 42, 8, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = stone; c.fillRect(cx - 5, baseY - 126, 10, 32);
  c.beginPath(); c.arc(cx, baseY - 130, 9, 0, Math.PI * 2); c.fill();
  // Water arcs; the left arc is missing in the twin.
  c.strokeStyle = "rgba(140,220,245,0.9)"; c.lineWidth = 3; c.lineCap = "round";
  c.beginPath(); c.moveTo(cx, baseY - 138); c.quadraticCurveTo(cx + 8, baseY - 152, cx + 4, baseY - 140); c.stroke();
  for (const s of [-1, 1]) {
    if (twin && s === -1) continue;
    c.beginPath();
    c.moveTo(cx, baseY - 134);
    c.quadraticCurveTo(cx + s * 40, baseY - 128, cx + s * 38, baseY - 98);
    c.stroke();
    c.beginPath();
    c.moveTo(cx + s * 40, baseY - 94);
    c.quadraticCurveTo(cx + s * 72, baseY - 82, cx + s * 68, baseY - 30);
    c.stroke();
  }
  c.fillStyle = "rgba(200,240,255,0.9)";
  const r = rng(1414);
  for (let i = 0; i < 22; i++) {
    const s = r() > 0.5 ? 1 : -1;
    if (twin && s === -1) continue;
    c.beginPath();
    c.arc(cx + s * (30 + r() * 42), baseY - 96 + r() * 62, 1.8, 0, Math.PI * 2);
    c.fill();
  }
}

function flowerBed(c, x, baseY, w, main, seed) {
  c.fillStyle = "#4a3421";
  c.beginPath(); c.ellipse(x + w / 2, baseY - 4, w / 2, 17, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#2e6b3e";
  c.beginPath(); c.ellipse(x + w / 2, baseY - 12, w / 2 - 6, 16, 0, 0, Math.PI * 2); c.fill();
  const r = rng(seed);
  const cols = [main, main, "#ffffff", main, main];
  for (let i = 0; i < 17; i++) {
    const fx = x + 14 + r() * (w - 28);
    const fy = baseY - 2 - r() * 16;
    flower(c, fx, fy, 0.72 + r() * 0.4, cols[i % cols.length], "#ffd97a");
  }
  // Stone edging.
  c.fillStyle = "#b8c0c6";
  for (let i = 0; i < 9; i++) {
    c.beginPath();
    c.ellipse(x + 8 + i * ((w - 16) / 8), baseY + 8, 9, 5.5, 0, 0, Math.PI * 2);
    c.fill();
  }
}

function telescope(c, x, baseY, twin) {
  // Tripod.
  c.strokeStyle = "#4a3220"; c.lineWidth = 4.4; c.lineCap = "round";
  for (const dx of [-26, 0, 26]) {
    c.beginPath(); c.moveTo(x, baseY - 52); c.lineTo(x + dx, baseY); c.stroke();
  }
  // Tube, tilted up at the sky; brass in the original, teal in the twin.
  c.save();
  c.translate(x, baseY - 58);
  c.rotate(twin ? -0.32 : -0.55);
  const tube = c.createLinearGradient(0, -11, 0, 11);
  if (twin) { tube.addColorStop(0, "#3fd4c4"); tube.addColorStop(1, "#17776e"); }
  else { tube.addColorStop(0, "#f4c95e"); tube.addColorStop(1, "#b97e1e"); }
  c.fillStyle = tube;
  roundRect(c, -14, -11, 92, 22, 9); c.fill();
  c.fillStyle = "#33415e";
  roundRect(c, 70, -13, 14, 26, 5); c.fill();
  c.fillStyle = "#a8e4f5";
  c.beginPath(); c.ellipse(84, 0, 4, 10, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#5a3a24"; roundRect(c, -26, -6, 14, 12, 4); c.fill();
  c.restore();
  c.fillStyle = "#33415e";
  c.beginPath(); c.arc(x, baseY - 54, 7, 0, Math.PI * 2); c.fill();
}

function butterfly(c, x, y, s, col) {
  c.fillStyle = col;
  for (const m of [-1, 1]) {
    c.beginPath(); c.ellipse(x + m * 11 * s, y - 7 * s, 12 * s, 8 * s, m * -0.55, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(x + m * 9 * s, y + 6 * s, 9 * s, 6.5 * s, m * 0.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(255,255,255,0.65)";
    c.beginPath(); c.arc(x + m * 13 * s, y - 9 * s, 2.6 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = col;
  }
  c.fillStyle = "#33415e";
  c.beginPath(); c.ellipse(x, y, 3 * s, 11 * s, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#33415e"; c.lineWidth = 1.6 * s; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, y - 10 * s); c.quadraticCurveTo(x - 8 * s, y - 20 * s, x - 12 * s, y - 21 * s); c.stroke();
  c.beginPath(); c.moveTo(x, y - 10 * s); c.quadraticCurveTo(x + 8 * s, y - 20 * s, x + 12 * s, y - 21 * s); c.stroke();
}

function bench(c, x, y) {
  c.fillStyle = "#6d4a2c";
  for (let i = 0; i < 3; i++) c.fillRect(x, y - 34 + i * 10, 74, 6);
  c.fillRect(x - 2, y - 4, 78, 7);
  c.fillStyle = "#33415e";
  c.fillRect(x + 4, y + 3, 6, 22); c.fillRect(x + 64, y + 3, 6, 22);
  c.fillRect(x + 2, y - 38, 5, 36); c.fillRect(x + 67, y - 38, 5, 36);
}

function wateringCan(c, x, y) {
  c.fillStyle = "#2f8a7a";
  roundRect(c, x - 17, y - 26, 34, 26, 6); c.fill();
  c.strokeStyle = "#2f8a7a"; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.moveTo(x - 16, y - 20); c.lineTo(x - 34, y - 34); c.stroke();
  c.beginPath(); c.arc(x + 2, y - 28, 12, Math.PI, Math.PI * 2); c.stroke();
  c.fillStyle = "#1f6b5e";
  c.beginPath(); c.ellipse(x - 37, y - 36, 7, 4.6, -0.7, 0, Math.PI * 2); c.fill();
  c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(x - 12, y - 23, 6, 18);
}

function lampPost(c, x, baseY) {
  c.fillStyle = "#2e3c4a"; c.fillRect(x - 3, baseY - 84, 6, 84);
  c.beginPath(); c.ellipse(x, baseY, 13, 4.5, 0, 0, Math.PI * 2); c.fill();
  glow(c, x, baseY - 96, 34, "rgba(255,220,150,0.4)");
  c.fillStyle = "#ffe9a8"; roundRect(c, x - 10, baseY - 108, 20, 24, 6); c.fill();
  c.strokeStyle = "#2e3c4a"; c.lineWidth = 2.4; roundRect(c, x - 10, baseY - 108, 20, 24, 6); c.stroke();
  c.fillStyle = "#2e3c4a";
  c.beginPath(); c.moveTo(x - 14, baseY - 108); c.lineTo(x, baseY - 122); c.lineTo(x + 14, baseY - 108); c.closePath(); c.fill();
}

function pottedFern(c, x, baseY) {
  c.fillStyle = "#a85a34";
  c.beginPath();
  c.moveTo(x - 18, baseY - 30); c.lineTo(x + 18, baseY - 30);
  c.lineTo(x + 13, baseY); c.lineTo(x - 13, baseY);
  c.closePath(); c.fill();
  c.fillStyle = "#8a4526"; c.fillRect(x - 20, baseY - 37, 40, 9);
  c.strokeStyle = "#2e8a4a"; c.lineWidth = 3; c.lineCap = "round";
  for (const dx of [-20, -12, -5, 2, 9, 17]) {
    c.beginPath();
    c.moveTo(x, baseY - 36);
    c.quadraticCurveTo(x + dx * 0.7, baseY - 62, x + dx * 1.5, baseY - 66 + Math.abs(dx) * 0.9);
    c.stroke();
  }
}

/* ---------------- Scene catalogue ---------------- */

export const SCENES = [
  {
    id: "market",
    name: "The Mirrored Market",
    tab: "1 Market",
    paint: paintMarket,
    diffs: [
      { x: 482, y: 56, r: 34, label: "the moon filled in" },
      { x: 280, y: 108, r: 32, label: "the centre lantern changed colour" },
      { x: 107, y: 162, r: 28, label: "a bunting flag vanished" },
      { x: 118, y: 192, r: 42, label: "the left awning swapped its stripes" },
      { x: 436, y: 236, r: 34, label: "the hanging sign changed its emblem" },
      { x: 464, y: 352, r: 34, label: "the cat left its crates" },
      { x: 210, y: 430, r: 30, label: "an extra blue jar appeared" },
    ],
  },
  {
    id: "harbor",
    name: "Harbor at Dawn",
    tab: "2 Harbor",
    paint: paintHarbor,
    diffs: [
      { x: 118, y: 82, r: 30, label: "a gull flew away" },
      { x: 482, y: 190, r: 42, label: "the lighthouse bands changed colour" },
      { x: 292, y: 128, r: 30, label: "the pennant changed colour" },
      { x: 292, y: 216, r: 36, label: "the sail emblem changed shape" },
      { x: 74, y: 280, r: 30, label: "a cottage window went dark" },
      { x: 408, y: 372, r: 32, label: "the buoy changed colour" },
      { x: 92, y: 438, r: 34, label: "an extra barrel appeared" },
    ],
  },
  {
    id: "garden",
    name: "The Glass Garden",
    tab: "3 Garden",
    paint: paintGarden,
    diffs: [
      { x: 280, y: 90, r: 32, label: "the glasshouse star changed colour" },
      { x: 150, y: 164, r: 30, label: "the butterfly changed its wings" },
      { x: 73, y: 208, r: 34, label: "the birdhouse roof changed colour" },
      { x: 480, y: 262, r: 46, label: "the telescope changed colour" },
      { x: 238, y: 300, r: 36, label: "a fountain arc dried up" },
      { x: 110, y: 424, r: 44, label: "the flower bed changed colour" },
      { x: 494, y: 414, r: 36, label: "an extra fern appeared" },
    ],
  },
];
