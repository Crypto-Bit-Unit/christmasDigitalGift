// =========================================================================
// 1. DEFAULT LETTER DATA, PERSISTENCE & SHAREABLE URL HASH
// =========================================================================
const STORAGE_KEY = 'winter_whispers_letter_gela_v2';
const DEFAULT_DATA = {
  crushName: 'Gela',
  senderName: 'Your crushiecakes, Nathan',
  notes: [
    {
      emoji: '✨',
      title: 'First Spark',
      text: 'Even though we have only been seeing each other this month, you have already made my days brighter just by showing up.'
    },
    {
      emoji: '🌿',
      title: 'Calm & Safe',
      text: 'There is something about your presence that makes me feel calm and safe, and I appreciate that more than I can say.'
    },
    {
      emoji: '📚',
      title: 'Aim High',
      text: 'Mag-aral ng mabuti ha,I pray na hindi ka na tamad next year and this holiday seasons and focus sa studies; focus on gaining intelligence cuz knowledge is power. Keep pursuing your goals in acads, aim high, soar high, and help your parents as well.'
    },
    {
      emoji: '💤',
      title: 'Take note! No Puyat! ',
      text: 'Keep chasing your dreams and build and establish a better habits; and please, wag na wag ka nang magpupuyat, okay? Your health matters, too. HAHAHA.'
    }
  ],
  finalLetter:
    'Dear {crush},\n\n' +
    'I know we have only been seeing each other this month, but somehow, you\'ve already made my days a little brighter just by showing up. There\'s something about your presence that makes me feel calm and safe, and I want you to know how much I appreciate that.\n\n' +
    'To be honest, I like you a lot. I\'ve had a crush on you ever since we first met, and I\'m genuinely happy that we\'ve gotten closer. I hope what we have continues to grow and lasts for a long time.\n\n' +
    'But there\'s something I also want you to understand. You\'re younger than me, and you still have so much time to explore, discover yourself, experience new things, and figure out what you truly want in life. I don\'t ever want to become a reason for you to feel pressured, restricted, or burdened. I want you to have the freedom to grow into the person you\'re meant to become.\n\n' +
    'I know you have feelings for me, too, and I appreciate that. But I also want us to understand our feelings beyond the excitement of having someone who gives us attention and affection. Sometimes, feelings can change, and that\'s okay. So, take your time and ask yourself: Are you genuinely falling in love with me as a person, or are you falling in love with how I make you feel?\n\n' +
    'I don\'t want you to rush into anything just because things feel good right now. I want whatever we have to be genuine, intentional, and built on mutual understanding. I\'d rather have something that grows naturally than something we force just to make it last.\n\n' +
    'And while you\'re exploring life, please don\'t forget to take care of yourself. Keep establishing healthy habits, pursue your interests and dreams, and continue becoming a better version of yourself. And please, wag na wag ka nang magpupuyat, okay? Your health matters, too. HAHAHA.\n\n' +
    'Mag-aral ng mabuti ha and focus sa studies—focus on gaining intelligence cuz knowledge is power. I want u to keep pursuing your goals in acads, aim high, and soar high. Help your parents as well.\n\n' +
    'Most importantly, never lose yourself in the process of loving someone. Keep growing, keep discovering, and keep becoming who you are meant to be.\n\n' +
    'I\'m happy that I met you, {crush}. And whatever happens, I hope we can continue making beautiful memories together, one day at a time.\n\n' +
    'Take care always.'
};

let letterData = JSON.parse(JSON.stringify(DEFAULT_DATA));
const collectedIds = new Set();

function loadLetterData() {
  try {
    if (window.location.hash && window.location.hash.startsWith('#letter=')) {
      const encoded = window.location.hash.slice('#letter='.length);
      const decoded = JSON.parse(decodeURIComponent(escape(atob(encoded))));
      if (decoded && decoded.notes && decoded.notes.length === 4) {
        letterData = decoded;
        return;
      }
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.notes && parsed.notes.length === 4) {
        letterData = parsed;
      }
    }
  } catch (_) {}
}

function saveLetterData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(letterData));
  } catch (_) {}
}

function buildShareableLink() {
  try {
    const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(letterData))));
    const url = `${window.location.origin}${window.location.pathname}#letter=${b64}`;
    window.history.replaceState(null, '', url);
    return url;
  } catch (_) {
    return window.location.href;
  }
}

// =========================================================================
// 1B. EXACT-DAY DATE LOCK (DEFAULT: DECEMBER 25 ONLY)
// =========================================================================
const scheduleConfig = {
  enabled: true,
  monthDay: '12-25', // MM-DD
  mode: 'exact' // 'exact' = Dec 25 only, 'onward' = Dec 25 and after
};

loadLetterData();
if (letterData.schedule) Object.assign(scheduleConfig, letterData.schedule);

function isPreviewBypassed() {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('preview') === '1' || window.location.hash.includes('preview=1');
  } catch (_) {
    return false;
  }
}

function parseMonthDay(str) {
  const m = /^(\d{2})-(\d{2})$/.exec((str || '').trim());
  if (!m) return { month: 12, day: 25 };
  const month = Math.min(12, Math.max(1, Number(m[1])));
  const day = Math.min(31, Math.max(1, Number(m[2])));
  return { month, day };
}

function isDateUnlocked(now = new Date()) {
  if (!scheduleConfig.enabled || isPreviewBypassed()) return true;
  const { month, day } = parseMonthDay(scheduleConfig.monthDay);
  const curMonth = now.getMonth() + 1;
  const curDay = now.getDate();
  if (scheduleConfig.mode === 'onward') {
    return curMonth > month || (curMonth === month && curDay >= day);
  }
  return curMonth === month && curDay === day;
}

function getNextUnlockDate(now = new Date()) {
  const { month, day } = parseMonthDay(scheduleConfig.monthDay);
  let year = now.getFullYear();
  let target = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (target <= now) {
    target = new Date(year + 1, month - 1, day, 0, 0, 0, 0);
  }
  return target;
}

let wasDateLocked = false;
let shownUnlockToast = false;

function updateDateLockGate() {
  const lockModal = document.getElementById('datelock-modal');
  const welcomeModal = document.getElementById('welcome-modal');
  if (!lockModal) return;

  const now = new Date();
  const unlocked = isDateUnlocked(now);
  const { month, day } = parseMonthDay(scheduleConfig.monthDay);
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const label = `${monthNames[month - 1]} ${day}`;

  if (unlocked) {
    const justUnlocked = wasDateLocked && !shownUnlockToast;
    wasDateLocked = false;
    lockModal.classList.add('hidden');
    lockModal.classList.remove('flex');
    if (justUnlocked) {
      shownUnlockToast = true;
      showToast(`Merry Christmas! ${label} is here — the letter is now unlocked.`);
      if (typeof audio !== 'undefined' && audio.playChime) audio.playChime();
    }
    return;
  }

  wasDateLocked = true;

  lockModal.classList.remove('hidden');
  lockModal.classList.add('flex');
  if (welcomeModal) welcomeModal.classList.add('hidden');

  const curMonth = now.getMonth() + 1;
  const curDay = now.getDate();
  const isAfterExactDay = scheduleConfig.mode === 'exact' && (curMonth > month || (curMonth === month && curDay > day));

  document.getElementById('lock-title').textContent =
    scheduleConfig.mode === 'exact' ? `Opens Only on ${label}` : `Unlocks on ${label}`;
  document.getElementById('lock-subtitle').textContent = isAfterExactDay
    ? `${label} has passed—this letter is set to open strictly on ${label}. Next countdown:`
    : `This snowy love letter is sealed until ${label}. Come back then to open the garden.`;
  document.getElementById('lock-date-now').textContent = `Current device date: ${now.toLocaleString()}`;

  const target = getNextUnlockDate(now);
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  document.getElementById('cd-days').textContent = String(days).padStart(2, '0');
  document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
  document.getElementById('cd-mins').textContent = String(mins).padStart(2, '0');
  document.getElementById('cd-secs').textContent = String(secs).padStart(2, '0');
}


// Toast feedback helper
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('status-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

// =========================================================================
// 2. WEB AUDIO MUSIC BOX SYNTHESIZER
// =========================================================================
const audio = {
  ctx: null,
  enabled: false,
  timer: null,
  step: 0,
  notes: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46, 523.25, 659.25, 783.99, 1046.5],
  ensure() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  playNote(freq, dur = 1.2, vol = 0.04) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  },
  playChime() {
    if (!this.enabled) return;
    this.ensure();
    this.playNote(783.99, 0.9, 0.06);
    setTimeout(() => this.playNote(1046.5, 1.1, 0.06), 110);
  },
  toggle() {
    this.enabled = !this.enabled;
    const icon = document.getElementById('audio-icon');
    if (this.enabled) {
      this.ensure();
      if (icon) icon.textContent = '♪ On';
      this.timer = setInterval(() => {
        if (!this.enabled) return;
        this.playNote(this.notes[this.step % this.notes.length], 1.4, 0.025);
        this.step++;
      }, 680);
    } else {
      if (icon) icon.textContent = '♪ Off';
      clearInterval(this.timer);
      this.timer = null;
    }
  }
};
