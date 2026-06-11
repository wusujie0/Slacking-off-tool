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
const startTimerBtn = document.getElementById("startTimerBtn");
const pauseTimerBtn = document.getElementById("pauseTimerBtn");
const stopTimerBtn = document.getElementById("stopTimerBtn");
const timerPanel = document.getElementById("timerPanel");
const timerValue = document.getElementById("timerValue");
const modeBtn = document.getElementById("modeBtn");
const themeBtn = document.getElementById("themeBtn");
const drawModeHint = document.getElementById("drawModeHint");
const appTitle = document.getElementById("appTitle");
const appSubtitle = document.getElementById("appSubtitle");
const recommendation = document.getElementById("recommendation");
const fishLevel = document.getElementById("fishLevel");
const fishAction = document.getElementById("fishAction");
const tankFill = document.getElementById("tankFill");
const tankPercent = document.getElementById("tankPercent");
const tankFishStrip = document.getElementById("tankFishStrip");
const tankPanel = document.getElementById("tankPanel");
const historyList = document.getElementById("historyList");
const badgePanel = document.getElementById("badgePanel");
const resultBlocks = document.querySelectorAll(".result");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let lastPercent = 50;
let drawing = false;
let timerInterval = null;
let timerSeconds = 0;
let timerPaused = false;
let drawCount = 0;
let today = new Date().toISOString().split("T")[0];
let history = [];
let nonRepeatMode = false;
let remainingActivities = [...activities];
let currentTheme = "fish-sign";

function shuffleList(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function resetRemainingActivities() {
  remainingActivities = shuffleList(activities);
}

function randomItem(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function getStorageKey() {
  return `slacking-off-${today}`;
}

function getThemeKey() {
  return "slacking-off-theme";
}

function getModeKey() {
  return "slacking-off-non-repeat";
}

function loadHistory() {
  const stored = localStorage.getItem(getStorageKey());
  return stored ? JSON.parse(stored) : { history: [], draws: 0 };
}

function saveHistory() {
  const key = getStorageKey();
  localStorage.setItem(key, JSON.stringify({ history, draws: drawCount }));
}

function savePreferences() {
  localStorage.setItem(getThemeKey(), currentTheme);
  localStorage.setItem(getModeKey(), String(nonRepeatMode));
}

function updateHistoryUI() {
  if (history.length === 0) {
    historyList.innerHTML = '<p class="hint">还没有摸过鱼呢...</p>';
    return;
  }
  const items = history.map((item) => `<div class="history-item">✓ ${item}</div>`).join("");
  historyList.innerHTML = items;
}

function checkAchievement() {
  if (drawCount >= 10 && badgePanel.style.display === "none") {
    badgePanel.style.display = "block";
    badgePanel.classList.add("reveal");
  }
}

function applyTheme(theme) {
  currentTheme = theme;
  document.body.dataset.theme = theme;
  if (theme === "shrine") {
    appTitle.textContent = "摸鱼神社";
    appSubtitle.textContent = "今日神谕：该摸哪条鱼？";
    themeBtn.textContent = "切换到：今日鱼签";
    document.title = "摸鱼神社";
  } else {
    appTitle.textContent = "今日鱼签";
    appSubtitle.textContent = "今天适合摸什么鱼？";
    themeBtn.textContent = "切换到：摸鱼神社";
    document.title = "今日鱼签";
  }
}

function updateDrawModeUI() {
  if (nonRepeatMode) {
    modeBtn.textContent = "不重复模式：开";
    drawModeHint.textContent = `本轮剩余 ${remainingActivities.length} 项，抽完自动重置`;
    return;
  }
  modeBtn.textContent = "不重复模式：关";
  drawModeHint.textContent = "当前为随机抽签模式";
}

function toggleDrawMode() {
  nonRepeatMode = !nonRepeatMode;
  if (nonRepeatMode) {
    resetRemainingActivities();
  }
  updateDrawModeUI();
  savePreferences();
}

function toggleTheme() {
  applyTheme(currentTheme === "fish-sign" ? "shrine" : "fish-sign");
  savePreferences();
}

function nextActivity() {
  if (!nonRepeatMode) {
    return randomItem(activities);
  }
  if (remainingActivities.length === 0) {
    resetRemainingActivities();
  }
  return remainingActivities.pop();
}

function startTimer() {
  if (timerInterval) {
    return;
  }
  const match = fishAction.textContent.match(/(\d+)/);
  const minutes = match ? Number.parseInt(match[1], 10) : 5;
  timerSeconds = minutes * 60;
  timerPaused = false;
  timerPanel.style.display = "block";
  pauseTimerBtn.style.display = "inline-block";
  pauseTimerBtn.textContent = "⏸️ 暂停";
  updateTimerDisplay();

  timerInterval = window.setInterval(() => {
    timerSeconds -= 1;
    updateTimerDisplay();
    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerValue.textContent = "完成！";
      pauseTimerBtn.style.display = "none";
      playNotification();
      window.setTimeout(() => {
        timerPanel.style.display = "none";
      }, 2000);
    }
  }, 1000);
}

function updateTimerDisplay() {
  const mins = Math.floor(timerSeconds / 60);
  const secs = timerSeconds % 60;
  timerValue.textContent = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function pauseOrResumeTimer() {
  if (!timerPanel || timerPanel.style.display === "none") {
    return;
  }
  if (!timerPaused) {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerPaused = true;
    pauseTimerBtn.textContent = "▶️ 继续";
    return;
  }
  timerPaused = false;
  pauseTimerBtn.textContent = "⏸️ 暂停";
  timerInterval = window.setInterval(() => {
    timerSeconds -= 1;
    updateTimerDisplay();
    if (timerSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerValue.textContent = "完成！";
      pauseTimerBtn.style.display = "none";
      playNotification();
      window.setTimeout(() => {
        timerPanel.style.display = "none";
      }, 2000);
    }
  }, 1000);
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
  }
  timerInterval = null;
  timerPaused = false;
  timerPanel.style.display = "none";
  pauseTimerBtn.style.display = "none";
}

function playNotification() {
  if (typeof Audio !== 'undefined') {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.frequency.value = 800;
    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.2);
  }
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
  const activity = nextActivity();
  recommendation.textContent = activity;
  const level = randomItem(fishLevels);
  fishLevel.textContent = level.level;
  fishAction.textContent = level.action;
  const percent = Math.floor(Math.random() * 41) + 55;
  setTank(percent);
  flashResults();
  
  // 添加到历史记录
  drawCount++;
  if (!history.includes(activity)) {
    history.push(activity);
  }
  saveHistory();
  updateHistoryUI();
  updateDrawModeUI();
  checkAchievement();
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
startTimerBtn.addEventListener("click", startTimer);
pauseTimerBtn.addEventListener("click", pauseOrResumeTimer);
stopTimerBtn.addEventListener("click", stopTimer);
modeBtn.addEventListener("click", toggleDrawMode);
themeBtn.addEventListener("click", toggleTheme);

// 初始化历史记录
const saved = loadHistory();
history = saved.history;
drawCount = saved.draws;

const savedTheme = localStorage.getItem(getThemeKey());
if (savedTheme === "shrine" || savedTheme === "fish-sign") {
  currentTheme = savedTheme;
}
applyTheme(currentTheme);

nonRepeatMode = localStorage.getItem(getModeKey()) === "true";
if (nonRepeatMode) {
  resetRemainingActivities();
}
updateDrawModeUI();

updateHistoryUI();
checkAchievement();

setTank(lastPercent);
