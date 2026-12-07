"use strict";

const cfg = window.JASMINE_CONFIG;
const $ = (id) => document.getElementById(id);
const garden = $("garden");
const grove = $("grove");
const buds = $("buds");
const canvas = $("landscape");
const ctx = canvas.getContext("2d", { alpha: false });
const dialog = $("dialog");
const audio = $("audio");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const progressKey = "jasmine100.v1.progress";
const wishKey = "jasmine100.v1.wish";
const total = 100;
const perPath = 11;
const pathCount = 9;
const positions = [
  [.14, .33], [.38, .34], [.62, .32], [.86, .35],
  [.21, .57], [.50, .58], [.79, .56],
  [.13, .81], [.37, .83], [.63, .81], [.87, .83],
];

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch { return false; }
}
const stored = read(progressKey, []);
const collected = new Set(Array.isArray(stored)
  ? stored.filter((id) => Number.isInteger(id) && id >= 1 && id <= total)
  : []);
if (collected.size < total) collected.delete(total);
let wish = read(wishKey, "");
if (typeof wish !== "string") wish = "";
let wishPersisted = Boolean(wish);
let path = 0;
let theme = "day";
let trigger;
let recentMemory = -1;
let themeClicks = 0;
let themeTimer;
let shadePressed = false;

function updateDays() {
  const raw = cfg.startDate;
  const start = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(raw + "T00:00:00Z") : new Date(NaN);
  const valid = Number.isFinite(+start) && start.toISOString().slice(0, 10) === raw;
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = valid ? Math.max(0, 1 + Math.round((today - start) / 86_400_000)) : 0;
  $("count").textContent = valid ? "我们在一起的第 " + days + " 天" : "请填写有效的开始日期";
  $("anniversary").hidden = days < total;
}
function tell(text = "") { $("notice").textContent = text; }

function showCard(button, mode, title, text) {
  trigger = button;
  dialog.dataset.mode = mode;
  $("dialog-title").textContent = title;
  $("dialog-body").textContent = text;
  $("confirm").hidden = mode !== "reset";
  $("wish-form").hidden = mode !== "final";
  if (mode === "final") {
    $("wish").value = "";
    $("wish-result").textContent = wishPersisted ? cfg.wishSavedText : "";
    $("saved-wish").hidden = !wish;
    $("saved-wish").textContent = wish;
  }
  dialog.showModal();
  dialog.scrollTop = 0;
  $("dialog-title").focus({ preventScroll: true });
}
dialog.addEventListener("pointerdown", (event) => { shadePressed = event.target === dialog; });
dialog.addEventListener("click", (event) => {
  if (shadePressed && event.target === dialog) dialog.close();
  shadePressed = false;
});
dialog.addEventListener("close", () => {
  if (!dialog.open) (trigger?.isConnected ? trigger : $("next")).focus({ preventScroll: true });
});
$("close").addEventListener("click", () => dialog.close());

function updateProgress() {
  $("progress").value = collected.size;
  $("progress-text").textContent = "已点亮 " + collected.size + " / 100 朵茉莉";
  $("path").textContent = "花径 " + (path + 1) + " / " + pathCount;
}
function labelBud(button, id) {
  const open = collected.has(id);
  button.dataset.open = String(open);
  button.setAttribute("aria-label", (id === total ? "金色花苞，第 100 朵茉莉" : "第 " + id + " 朵茉莉") + (open ? "，已点亮" : "，待点亮"));
}
function placeBud(id, x, y) {
  const button = document.createElement("button");
  button.className = "bud";
  button.type = "button";
  button.dataset.id = id;
  button.style.left = x * 100 + "%";
  button.style.top = y * 100 + "%";
  button.setAttribute("aria-haspopup", "dialog");
  labelBud(button, id);
  buds.append(button);
}
function paintBuds() {
  buds.replaceChildren();
  positions.forEach(([x, y], i) => placeBud(path * perPath + i + 1, x, y));
  if (collected.size >= total - 1) placeBud(total, .50, .10);
  updateProgress();
  measure();
}
function lightBud(button) {
  const id = Number(button.dataset.id);
  const wasOpen = collected.has(id);
  if (!wasOpen) {
    collected.add(id);
    labelBud(button, id);
    updateProgress();
    fresh = { id, time };
    if (collected.size === total - 1) {
      tell(cfg.unlockedText);
      placeBud(total, .50, .10);
      measure();
    }
    if (!save(progressKey, [...collected])) tell("浏览器暂时无法保存进度，刷新后可能丢失。");
  }
  if (id === total) {
    stormUntil = time + 12;
    if ($("notice").textContent === cfg.unlockedText) tell();
    showCard(button, "final", cfg.finalTitle, cfg.finalConfession);
  } else {
    const reason = cfg.reasons[(id - 1) % cfg.reasons.length] || "想送你一朵茉莉。";
    showCard(button, "reason", cfg.reasonTitle.replace("{day}", id), reason);
  }
}

function walk(delta) {
  path = (path + delta + pathCount) % pathCount;
  paintBuds();
}
$("prev").addEventListener("click", () => walk(-1));
$("next").addEventListener("click", () => walk(1));
$("memory").addEventListener("click", (event) => {
  const all = cfg.memories;
  if (all.length > 1) recentMemory = (recentMemory + 1 + Math.floor(Math.random() * (all.length - 1))) % all.length;
  else recentMemory = 0;
  const entry = all[recentMemory] || { title: "回忆留白", text: "在配置里为这片花海写下第一条回忆吧。" };
  showCard(event.currentTarget, "memory", entry.title, entry.text);
});
$("reset").addEventListener("click", (event) => showCard(event.currentTarget, "reset", cfg.resetTitle, cfg.resetText));
$("confirm").addEventListener("click", () => {
  collected.clear();
  path = 0;
  stormUntil = 0;
  fresh = null;
  paintBuds();
  tell(save(progressKey, null) ? "花海已经回到最初的样子。" : "花海已在本页重置，浏览器暂时无法更新保存。");
  dialog.close();
});
$("wish-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = $("wish").value.trim();
  if (!text) {
    $("wish-result").textContent = "先写一句小小的愿望吧。";
    $("wish").focus();
    return;
  }
  wish = text;
  wishPersisted = save(wishKey, wish);
  $("wish").value = "";
  $("wish-result").textContent = wishPersisted ? cfg.wishSavedText : "愿望已留在本页，浏览器暂时无法保存。";
  tell($("wish-result").textContent);
  $("saved-wish").textContent = wish;
  $("saved-wish").hidden = false;
});

let musicState = "off";
let playToken = 0;
function showMusic(state) {
  musicState = state;
  $("music").setAttribute("aria-pressed", String(state !== "off"));
  $("music-text").textContent = { off: "音乐关闭", loading: "音乐加载中", on: "音乐播放中" }[state];
}
function musicError() {
  audio.pause();
  showMusic("off");
  tell("音乐暂时播不了。请检查 assets 中的文件和配置里的路径。");
}
$("music").addEventListener("click", async () => {
  const token = ++playToken;
  if (musicState !== "off") {
    audio.pause();
    showMusic("off");
    return;
  }
  if (!cfg.musicPath) { tell("花海里还没放入背景音乐。"); return; }
  tell();
  showMusic("loading");
  if (audio.getAttribute("src") !== cfg.musicPath || audio.error) audio.src = cfg.musicPath;
  try {
    await audio.play();
    if (token === playToken && musicState === "loading") showMusic("on");
  } catch {
    if (token === playToken && musicState === "loading") musicError();
  }
});
audio.addEventListener("error", () => { if (musicState !== "off") musicError(); });

$("theme").addEventListener("click", () => {
  theme = theme === "day" ? "night" : "day";
  garden.dataset.theme = theme;
  $("theme").setAttribute("aria-pressed", String(theme === "night"));
  $("theme-icon").textContent = theme === "night" ? "☾" : "☼";
  $("theme-text").textContent = theme === "night" ? "夜晚" : "白昼";
  applyPalette();
  clearTimeout(themeTimer);
  themeClicks += 1;
  if (themeClicks === 5) {
    themeClicks = 0;
    showerUntil = time + 5;
    tell(cfg.hiddenMessage);
  } else {
    themeTimer = setTimeout(() => { themeClicks = 0; }, 1600);
  }
});

let drag = null;
let suppressClick = false;
let windGoal = 0;
let wind = 0;
let camera = 0;
let cameraGoal = 0;
const blooms = [];
garden.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressClick = false;
  if (event.target.closest("button:not(.bud)")) return;
  drag = { id: event.pointerId, start: event.clientX, top: event.clientY, last: event.clientX, moved: false };
});
garden.addEventListener("pointermove", (event) => {
  if (!event.isPrimary) return;
  const bounds = grove.getBoundingClientRect();
  cameraGoal = (event.clientX - bounds.left) / bounds.width - .5;
  windGoal = cameraGoal * 18;
  if (drag?.id !== event.pointerId) return;
  if (Math.hypot(event.clientX - drag.start, event.clientY - drag.top) > 8) {
    drag.moved = true;
    if (!garden.hasPointerCapture(event.pointerId)) garden.setPointerCapture(event.pointerId);
  }
  if (drag.moved) windGoal = Math.max(-62, Math.min(62, wind + (event.clientX - drag.last) * 3));
  drag.last = event.clientX;
});
function release(event) {
  if (event.pointerId !== drag?.id) return;
  suppressClick = drag.moved;
  drag = null;
  windGoal = 0;
}
garden.addEventListener("pointerup", release);
garden.addEventListener("pointercancel", release);
garden.addEventListener("pointerleave", () => {
  if (drag) return;
  windGoal = 0;
  cameraGoal = 0;
});
garden.addEventListener("click", (event) => {
  if (suppressClick && event.detail) return;
  const button = event.target.closest(".bud");
  if (button) { lightBud(button); return; }
  if (!ctx || !event.detail || event.target.closest("button")) return;
  const rect = garden.getBoundingClientRect();
  if (blooms.length >= 18) blooms.shift();
  blooms.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, time });
});

// 把远景缓存到一张离屏画布，主动画只重绘近处花株、光点与花瓣。
const backdrop = document.createElement("canvas");
const sky = backdrop.getContext("2d", { alpha: false });
const flower = document.createElement("canvas");
flower.width = flower.height = 80;
const ink = flower.getContext("2d");
const tau = 2 * Math.PI;
let palette = cfg.colors.day;
let width = 0;
let height = 0;
let ratio = 1;
let horizon = 0;
let mobile = false;
let targets = [];
let plants = [];
let motes = [];
let fresh = null;
let frame = 0;
let time = 0;
let last = 0;
let showerUntil = 0;
let stormUntil = 0;
let resizeTimer;

function randomSeries(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
function circle(pen, x, y, radius) {
  pen.beginPath();
  pen.arc(x, y, radius, 0, tau);
}
function gradient(pen, y1, y2, colors) {
  const result = pen.createLinearGradient(0, y1, 0, y2);
  colors.forEach((value, i) => result.addColorStop(i / (colors.length - 1), value));
  return result;
}
function fillSky() {
  sky.setTransform(ratio, 0, 0, ratio, 0, 0);
  sky.fillStyle = gradient(sky, 0, horizon + 28, palette.sky);
  sky.fillRect(0, 0, width, height);
  const night = theme === "night";
  const rand = randomSeries(149);
  const sunX = width * .80;
  const sunY = horizon * (mobile ? .76 : .49);
  const sunR = Math.min(30, width * .048);
  const glow = sky.createRadialGradient(sunX, sunY, sunR * .32, sunX, sunY, sunR * 5);
  glow.addColorStop(0, night ? "#d5e9ff82" : "#fff2ccdc");
  glow.addColorStop(1, "#fff2cc00");
  sky.fillStyle = glow;
  sky.fillRect(0, 0, width, horizon);
  sky.fillStyle = night ? "#f5eddb" : "#fff7d4";
  circle(sky, sunX, sunY, sunR);
  sky.fill();

  if (night) {
    for (let i = 0; i < 120; i += 1) {
      sky.globalAlpha = .27 + rand() * .62;
      circle(sky, rand() * width, rand() * horizon, .35 + rand() * 1.25);
      sky.fill();
    }
    sky.globalAlpha = 1;
  }
  palette.hills.forEach((color, layer) => {
    sky.fillStyle = color;
    sky.beginPath();
    sky.moveTo(0, horizon + 10);
    for (let x = 0; x <= width + 8; x += 8) {
      const wave = Math.sin(x / width * (7 + layer * 2) + layer * 1.7);
      const ridge = Math.cos(x / width * 16 + layer);
      sky.lineTo(x, horizon - (3 - layer) * 11 + wave * (17 + layer * 6) + ridge * 8);
    }
    sky.lineTo(width + 8, horizon + 35);
    sky.lineTo(0, horizon + 35);
    sky.fill();
  });
  sky.fillStyle = gradient(sky, horizon - 4, height, palette.field);
  sky.fillRect(0, horizon, width, height - horizon);
  const mist = sky.createLinearGradient(0, horizon - 27, 0, horizon + 37);
  mist.addColorStop(0, "#fff4dd00");
  mist.addColorStop(.47, night ? "#abc7cd34" : "#f7f1ce7a");
  mist.addColorStop(1, "#fff4dd00");
  sky.fillStyle = mist;
  sky.fillRect(0, horizon - 27, width, 64);

  // 远处花点沿纵深渐大，分成宽窄交错的植被带。
  for (let i = 0; i < (mobile ? 1030 : 2900); i += 1) {
    const d = rand() ** 1.67;
    const x = rand() * width;
    const y = horizon + 8 + d * (height - horizon) * .72;
    const band = Math.sin(x * .013 + d * 25 + path);
    sky.fillStyle = (band > -.27 && rand() > .24) ? palette.flower : palette.leaf;
    sky.globalAlpha = .15 + rand() * .50;
    circle(sky, x, y, .4 + d * 2.4 + rand() * .82);
    sky.fill();
  }
  sky.globalAlpha = 1;
}

function paintFlower() {
  ink.clearRect(0, 0, 80, 80);
  for (let i = 0; i < 5; i += 1) {
    ink.save();
    ink.translate(40, 40);
    ink.rotate(i * tau / 5);
    ink.fillStyle = gradient(ink, -34, 1, [palette.flower, palette.flower, palette.shade]);
    ink.beginPath();
    ink.moveTo(0, 3);
    ink.bezierCurveTo(-18, -6, -16, -32, -3, -33);
    ink.bezierCurveTo(12, -39, 20, -16, 0, 3);
    ink.fill();
    ink.restore();
  }
  ink.fillStyle = palette.center;
  circle(ink, 40, 40, 5.4);
  ink.fill();
  ink.fillStyle = "#fff1ba";
  circle(ink, 38.5, 38.5, 1.8);
  ink.fill();
}
function applyPalette() {
  palette = cfg.colors[theme];
  garden.style.setProperty("--scene-ink", palette.text);
  if (!ctx || !width) return;
  fillSky();
  paintFlower();
}
function measure() {
  if (!ctx) return;
  const whole = garden.getBoundingClientRect();
  const lane = grove.getBoundingClientRect();
  width = whole.width;
  height = whole.height;
  if (!width || !height) return;
  mobile = width < 650 || matchMedia("(pointer: coarse)").matches;
  ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5_000_000 / (width * height)));
  backdrop.width = canvas.width = Math.round(width * ratio);
  backdrop.height = canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  horizon = Math.min(lane.top - whole.top + lane.height * .26, height * .60);
  targets = [...buds.children].map((button) => ({
    id: Number(button.dataset.id),
    x: lane.left - whole.left + parseFloat(button.style.left) * lane.width / 100,
    y: lane.top - whole.top + parseFloat(button.style.top) * lane.height / 100,
  }));
  const rand = randomSeries(648 + path * 147);
  plants = Array.from({ length: mobile ? 110 : 220 }, (_, i) => {
    const d = rand();
    return { d, x: rand() * width, y: horizon + 18 + d * (height - horizon), phase: rand() * tau, lean: rand() - .5, open: i % 6 !== 0 };
  }).sort((a, b) => a.d - b.d);
  motes = Array.from({ length: mobile ? 76 : 152 }, () => ({
    x: rand() * width, y: rand() * height, phase: rand() * tau, size: rand(), speed: 24 + rand() * 43,
  }));
  applyPalette();
}
function leaf(x, y, size, turn, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * .44, -size * .58, size, 0);
  ctx.quadraticCurveTo(size * .48, size * .33, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}
function bloom(x, y, radius, turn) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.drawImage(flower, -radius, -radius, radius * 2, radius * 2);
  ctx.restore();
}
function stem(x, y, length, sway, color) {
  ctx.lineWidth = Math.max(1, length / 28);
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - sway, y + length);
  ctx.quadraticCurveTo(x - sway * .65, y + length * .28, x, y);
  ctx.stroke();
  leaf(x - sway * .65, y + length * .56, length * .45, -2.62, color);
  leaf(x - sway * .42, y + length * .35, length * .40, -.46, color);
}
function paintPlants(motion, finale) {
  for (const plant of plants) {
    const { d, y, phase, lean, open } = plant;
    const sway = (Math.sin(time * 1.7 + plant.x * .009 + phase * .30) * (2 + d * 7) + wind * d * .55) * motion;
    const x = plant.x + camera * d * 30 * motion + sway;
    const length = (mobile ? 11 : 14) + d * d * (mobile ? 43 : 78);
    stem(x, y, length, sway + lean * 14, d > .65 ? palette.leaf : palette.hills[1]);
    const size = (mobile ? 3 : 4) + d * d * (mobile ? 15 : 20);
    if (open || finale) bloom(x, y, size * (finale ? 1.16 : 1), phase + sway * .021);
    else {
      ctx.fillStyle = palette.shade;
      circle(ctx, x, y, size * .33);
      ctx.fill();
    }
  }
}

function paintTargets(motion) {
  for (const { id, x, y } of targets) {
    const gold = id === total;
    const open = collected.has(id);
    const pulse = .5 + .5 * Math.sin(time * 2.5 + id);
    stem(x, y, gold ? 42 : 33, wind * .18 * motion, palette.leaf);
    const radius = (gold ? 18 : 12) + (open ? 0 : pulse * 4 * motion);
    ctx.strokeStyle = gold ? "#ffe0a0" : "#fff5da";
    ctx.lineWidth = gold ? 2 : 1.15;
    ctx.globalAlpha = open ? .18 : .48 + pulse * .28 * motion;
    circle(ctx, x, y, radius);
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (open) {
      const grow = fresh?.id === id ? Math.min(1, (time - fresh.time) * 3) : 1;
      bloom(x, y, (gold ? 22 : 18) * (.56 + grow * .44), id * .4);
    } else {
      ctx.fillStyle = gold ? "#ffebaf" : palette.flower;
      ctx.beginPath();
      ctx.ellipse(x, y - 1, gold ? 6 : 4.6, gold ? 9 : 6.6, .32 + wind * .006 * motion, 0, tau);
      ctx.fill();
    }
  }
}

function paintEffects(motion, finale) {
  const shower = time < showerUntil;
  const count = finale ? motes.length : shower ? 42 : mobile ? 10 : 21;
  for (let i = 0; i < motes.length; i += 1) {
    const { x, y, phase, size, speed } = motes[i];
    if (theme === "night" && i % 7 === 0) {
      ctx.fillStyle = "#e6ec97";
      ctx.globalAlpha = .24 + .55 * (.5 + .5 * Math.sin(time * 1.7 * motion + phase));
      circle(ctx, x + Math.sin(time * motion + phase) * 15, horizon + y * .63, .8 + size * 2.2);
      ctx.fill();
    }
    if (i >= Math.max(1, Math.floor(count * (reduced.matches ? .15 : 1)))) continue;
    ctx.globalAlpha = finale ? .79 : .53;
    ctx.fillStyle = palette.flower;
    const py = (y + time * speed * motion * (finale ? 2.2 : 1)) % height;
    const px = x + Math.sin(time * motion + phase) * (13 + size * 22) + wind * .22 * motion;
    ctx.beginPath();
    ctx.ellipse(px, py, 1.2 + size * 3.8, 1 + size * 1.8, phase + time * motion, 0, tau);
    ctx.fill();
  }
  const life = reduced.matches ? 1.2 : 2.6;
  while (blooms.length && time - blooms[0].time > life) blooms.shift();
  for (const effect of blooms) {
    const age = (time - effect.time) / life;
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = "#fff6da";
    ctx.lineWidth = 1.55;
    circle(ctx, effect.x, effect.y, 12 + age * 60 * motion);
    ctx.stroke();
    bloom(effect.x, effect.y, 12 + Math.min(1, age * 6) * 13 * motion, .55);
  }
  ctx.globalAlpha = 1;
}
function animate(now) {
  const dt = Math.min(.05, (now - (last || now)) / 1000);
  last = now;
  time += dt;
  const motion = reduced.matches ? .13 : 1;
  wind += (windGoal - wind) * Math.min(1, dt * 4.2);
  camera += (cameraGoal - camera) * Math.min(1, dt * 3.8);
  const finale = time < stormUntil;
  ctx.drawImage(backdrop, 0, 0, width, height);
  paintPlants(motion, finale);
  paintTargets(motion);
  if (finale) {
    ctx.fillStyle = reduced.matches ? "#fff0b31c" : "#fff0b337";
    ctx.fillRect(0, 0, width, height);
  }
  paintEffects(motion, finale);
  frame = requestAnimationFrame(animate);
}
function syncAnimation() {
  cancelAnimationFrame(frame);
  last = 0;
  if (ctx && !document.hidden) frame = requestAnimationFrame(animate);
}
function queueResize() {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(measure, 110);
}

document.title = cfg.pageTitle;
$("title").textContent = cfg.pageTitle;
$("welcome").textContent = cfg.welcomeText;
$("anniversary").textContent = cfg.day100Message;
$("wish-label").textContent = cfg.wishLabel;
$("wish").placeholder = cfg.wishPlaceholder;
garden.classList.toggle("no-canvas", !ctx);
updateDays();
if (collected.size === total - 1) tell(cfg.unlockedText);
paintBuds();
applyPalette();
window.addEventListener("resize", queueResize);
window.addEventListener("focus", updateDays);
window.setInterval(updateDays, 30_000);
if ("ResizeObserver" in window) {
  const observer = new ResizeObserver(queueResize);
  observer.observe(garden);
  observer.observe(grove);
}
document.addEventListener("visibilitychange", () => {
  syncAnimation();
  if (!document.hidden) updateDays();
});
syncAnimation();
