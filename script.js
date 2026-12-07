"use strict";

const config = window.ROOM_CONFIG;
const byId = (id) => document.getElementById(id);
const dialog = byId("memory");
const closeButton = byId("close-memory");
const dayCount = byId("day-count");
const memoryDays = byId("memory-days");
const anniversary = byId("anniversary");
const figure = byId("memory-photo");
const placeholder = figure.querySelector(".photo-placeholder");
const rain = dialog.querySelector(".rain");
const audio = byId("background-music");
const musicButtons = [byId("music-top"), byId("music-dialog")];
const musicStatuses = [byId("music-status"), byId("music-dialog-status")];

let activeItem;
let trigger;
let heartClicks = 0;
let shadePressed = false;
let musicState = "off";
let playAttempt = 0;

// 把两个本地自然日的年月日放在同一 UTC 标尺上相减，避免夏令时影响。
function updateDays() {
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const start = datePattern.test(config.startDate)
    ? new Date(`${config.startDate}T00:00:00Z`)
    : new Date(NaN);
  const valid = Number.isFinite(start.getTime())
    && start.toISOString().slice(0, 10) === config.startDate;
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const days = valid ? Math.max(0, Math.round((today - start) / 86_400_000) + 1) : 0;
  const text = valid
    ? config.dayText.replaceAll("{days}", String(days))
    : "请在 config.js 中填写有效的开始日期。";

  dayCount.textContent = text;
  memoryDays.textContent = text;
  anniversary.hidden = days < 100;
}

function showPhoto(item) {
  figure.querySelector("img")?.remove();
  placeholder.hidden = false;
  figure.hidden = !item.image && !item.showPlaceholder;
  if (!item.image) return;

  // 保留占位框直到图片成功载入。缺文件时浏览器不会显示破图。
  const photo = new Image();
  photo.alt = item.imageAlt || "纪念照片";
  photo.hidden = true;
  photo.addEventListener("load", () => {
    if (!photo.isConnected) return;
    placeholder.hidden = true;
    photo.hidden = false;
  }, { once: true });
  figure.append(photo);
  photo.src = item.image;
}

function startRain() {
  const colors = ["#f683a4", "#ffd38a", "#fbc8d2", "#a7d9e2"];
  const particles = document.createDocumentFragment();
  for (let index = 0; index < 30; index += 1) {
    const heart = document.createElement("span");
    heart.className = "pixel-heart";
    heart.style.setProperty("--left", `${Math.random() * 98}%`);
    heart.style.setProperty("--size", `${12 + Math.random() * 19}px`);
    heart.style.setProperty("--speed", `${3 + Math.random() * 4}s`);
    heart.style.setProperty("--delay", `${-Math.random() * 6}s`);
    heart.style.setProperty("--color", colors[index % colors.length]);
    particles.append(heart);
  }
  rain.replaceChildren(particles);
}

function openMemory(button) {
  trigger = button;
  activeItem = button.dataset.item;
  // 收起普通弹窗会保留计数，打开另一个物件或触发彩蛋后归零。
  heartClicks = activeItem === "heart" ? heartClicks + 1 : 0;
  const egg = heartClicks === 5;
  if (egg) heartClicks = 0;

  const item = egg ? config.easterEgg : config.items[activeItem];
  const title = byId("memory-title");
  title.textContent = item.title;
  byId("memory-body").textContent = item.body;
  memoryDays.hidden = activeItem !== "calendar";
  byId("memory-music").hidden = activeItem !== "record";
  closeButton.textContent = egg ? "收下告白并关闭" : "关闭";
  updateDays();
  showPhoto(item);
  rain.replaceChildren();
  if (egg) startRain();

  shadePressed = false;
  dialog.showModal();
  dialog.scrollTop = 0;
  title.focus({ preventScroll: true });
}

function renderMusic(message = "") {
  const labels = {
    off: "音乐已关闭",
    loading: "正在加载音乐",
    playing: "音乐正在播放",
  };
  for (const button of musicButtons) {
    button.querySelector("span").textContent = labels[musicState];
    button.setAttribute("aria-pressed", String(musicState !== "off"));
  }
  for (const status of musicStatuses) status.textContent = message;
}

function musicFailed() {
  musicState = "off";
  audio.pause();
  renderMusic("暂时播放不了音乐。可以检查素材文件和 config.js 里的音乐路径。");
}

async function toggleMusic() {
  const attempt = ++playAttempt;
  if (musicState !== "off") {
    musicState = "off";
    audio.pause();
    renderMusic();
    return;
  }
  if (!config.musicPath) {
    renderMusic("这间小屋还没放入背景音乐。");
    return;
  }

  musicState = "loading";
  renderMusic();
  if (audio.getAttribute("src") !== config.musicPath || audio.error) {
    audio.src = config.musicPath;
  }
  try {
    // play() 在用户的点击事件中直接调用，满足浏览器的自动播放限制。
    await audio.play();
    if (attempt !== playAttempt || musicState !== "loading") return;
    musicState = "playing";
    renderMusic();
  } catch {
    if (attempt === playAttempt && musicState === "loading") musicFailed();
  }
}

document.title = config.title;
byId("page-title").textContent = config.title;
document.querySelector(".brand span:last-child").textContent = config.brand;
byId("room-hint").textContent = config.roomHint;
anniversary.textContent = config.anniversaryText;
updateDays();
window.addEventListener("focus", updateDays);
window.setInterval(updateDays, 30_000);

for (const button of document.querySelectorAll("[data-item]")) {
  button.querySelector("span").textContent = config.items[button.dataset.item].label;
  button.addEventListener("click", () => openMemory(button));
}
for (const button of musicButtons) button.addEventListener("click", toggleMusic);
audio.addEventListener("error", () => {
  if (musicState !== "off") musicFailed();
});

closeButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("pointerdown", (event) => { shadePressed = event.target === dialog; });
dialog.addEventListener("click", (event) => {
  if (shadePressed && event.target === dialog) dialog.close();
  shadePressed = false;
});
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  rain.replaceChildren();
  trigger?.focus({ preventScroll: true });
});
