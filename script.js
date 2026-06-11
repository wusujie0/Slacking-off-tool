const activities = [
  "☕ 喝杯咖啡",
  "🌱 看看蓝雪花",
  "📚 学习15分钟",
  "🎮 玩游戏30分钟",
  "☕ 去接杯水",
  "🌱 看看蓝雪花长根没有",
  "🚶 在工位附近溜达3分钟",
  "📱 打开购物车然后关掉",
  "📊 假装研究K线5分钟",
  "📧 整理一下邮箱",
  "🪴 给植物拍张照片",
  "🎵 听一首歌",
  "💤 发呆2分钟",
  "🍌 吃根香蕉",
  "🐧 和AI聊天",
];

const fishLevels = [
  { level: "🐟 轻度摸鱼", action: "喝水3分钟" },
  { level: "🐟🐟 中度摸鱼", action: "刷手机10分钟" },
  { level: "🐟🐟🐟 重度摸鱼", action: "玩游戏30分钟" },
  { level: "🐟🐟🐟🐟 危险摸鱼", action: "打开B站" },
  { level: "🐟🐟🐟🐟🐟 作死级摸鱼", action: "开始研究要不要换工作" },
];

const SHUFFLE_STEPS = 6;
const SHUFFLE_MS = 48;

const button = document.getElementById("generateBtn");
const copyBtn = document.getElementById("copyBtn");
const recommendation = document.getElementById("recommendation");
const fishLevel = document.getElementById("fishLevel");
const fishAction = document.getElementById("fishAction");
const tankFill = document.getElementById("tankFill");
const tankPercent = document.getElementById("tankPercent");
const tankFishStrip = document.getElementById("tankFishStrip");
const tankPanel = document.getElementById("tankPanel");
const resultBlocks = document.querySelectorAll(".result");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let lastPercent = 50;
let drawing = false;

function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function fishStripHtml(fishCount) {
  const n = Math.max(0, Math.min(10, fishCount));
  const fishes = Array.from({ length: n }, () => '<span class="tank-fish">🐟</span>');
  return fishes.join("");
}

function setTank(percent) {
  lastPercent = percent;
  const slotCount = 10;
  const fishCount = Math.round((percent / 100) * slotCount);
  tankFill.style.width = `${percent}%`;
  tankFill.setAttribute("aria-valuenow", String(percent));
  tankPercent.textContent = String(percent);
  tankFishStrip.innerHTML = fishStripHtml(fishCount);
}

function flashResults() {
  button.classList.remove("tap");
  resultBlocks.forEach((block) => block.classList.remove("reveal"));
  recommendation.classList.remove("flash");
  fishLevel.classList.remove("flash");
  fishAction.classList.remove("flash");
  tankPanel.classList.remove("flash");
  void recommendation.offsetWidth;
  button.classList.add("tap");
  resultBlocks.forEach((block) => block.classList.add("reveal"));
  recommendation.classList.add("flash");
  fishLevel.classList.add("flash");
  fishAction.classList.add("flash");
  tankPanel.classList.add("flash");
}

function applyDraw() {
  recommendation.textContent = randomItem(activities);
  const level = randomItem(fishLevels);
  fishLevel.textContent = level.level;
  fishAction.textContent = level.action;
  const percent = Math.floor(Math.random() * 41) + 55;
  setTank(percent);
  flashResults();
}

function runShuffleStep(step) {
  if (step < SHUFFLE_STEPS) {
    recommendation.textContent = randomItem(activities);
    window.setTimeout(() => runShuffleStep(step + 1), SHUFFLE_MS);
    return;
  }
  applyDraw();
  drawing = false;
  button.disabled = false;
  copyBtn.disabled = false;
}

function startDraw() {
  if (drawing) return;
  if (reduceMotion.matches) {
    applyDraw();
    return;
  }
  drawing = true;
  button.disabled = true;
  copyBtn.disabled = true;
  runShuffleStep(0);
}

function buildShareText() {
  return [
    "【今日鱼签】",
    recommendation.textContent.trim(),
    fishLevel.textContent.trim(),
    `小提示：${fishAction.textContent.trim()}`,
    `鱼缸水位：${lastPercent}%`,
  ].join("\n");
}

async function copySign() {
  const text = buildShareText();
  try {
    await navigator.clipboard.writeText(text);
    const prev = copyBtn.textContent;
    copyBtn.textContent = "已复制";
    window.setTimeout(() => {
      copyBtn.textContent = prev;
    }, 1600);
  } catch {
    copyBtn.textContent = "复制失败，请手动选中";
    window.setTimeout(() => {
      copyBtn.textContent = "复制今日签文";
    }, 2000);
  }
}

button.addEventListener("click", startDraw);
copyBtn.addEventListener("click", copySign);

setTank(lastPercent);
