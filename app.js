/* ==========================================================
   《月子生活迷思大破解：飲食進補篇》核心遊戲邏輯
   ========================================================== */

const QUESTION_TIME = 20; // 每題限時 20 秒（配合 20 秒倒數音樂）
const MAX_POSSIBLE_SCORE = 7100; // 1000 + (1000+100) + (1000+200) + (2000+300) + (1000+500)
const SHAPES = ['▲', '◆', '●', '■'];
const DEFAULT_NICKNAMES = ['媽媽', '爸爸', '婆婆', '神隊友'];

// 5 道衛教題庫（嚴格依系統架構書內容）
const QUESTIONS = [
  {
    id: 1,
    isDouble: false,
    image: 'assets/q1_water.jpg',
    question: '第 1 題：坐月子不能喝白開水？',
    correctText: '產後需要適量補充水分，白開水是良好的水分來源，不應刻意限制喝水。',
    traps: [
      '白開水屬於生冷物質，只能喝米酒水或生化湯解渴。',
      '喝白開水會導致水腫與大肚子，應該完全禁水。',
      '喝白開水會讓母乳變稀，寶寶會吃不飽。'
    ],
    explanation: '產後流汗多且需要分泌乳汁，每天更需要充足水分！白開水零負擔又好吸收，並不會造成水腫或讓母乳變稀；反而刻意禁水容易便秘、泌尿道感染或影響乳汁分泌。'
  },
  {
    id: 2,
    isDouble: false,
    image: 'assets/q2_sesame_chicken.jpg',
    question: '第 2 題：每天都要吃麻油雞嗎？',
    correctText: '麻油雞不是每天必吃的食物，應注重飲食多樣化，避免過度攝取油脂及酒精。',
    traps: [
      '對，每天三餐都要吃，才能徹底驅除體內寒氣。',
      '前兩週必須每天吃，後兩週才能改吃其他補品。',
      '只要把酒精煮滾揮發，每天吃兩碗就絕對健康。'
    ],
    explanation: '天天吃麻油雞容易攝取過多熱量與油脂，不僅增加腸胃負擔與體重壓力，麻油與酒精過量也不利傷口癒合。產後飲食講求六大類食物均衡搭配，偶爾適量享用即可！'
  },
  {
    id: 3,
    isDouble: false,
    image: 'assets/q3_fruits.jpg',
    question: '第 3 題：坐月子不能吃水果？',
    correctText: '產後可以適量吃水果，水果含有維生素、礦物質及膳食纖維，有助於補充營養。',
    traps: [
      '水果大多偏寒性，吃了會讓子宮收縮不良與落髮。',
      '坐月子期間絕對不能吃任何水果，只能吃煮熟的蔬菜。',
      '必須把所有水果都加熱煮成湯，才能避免傷胃。'
    ],
    explanation: '新鮮水果富含維生素 C 與膳食纖維，能幫助產後傷口修復、提升免疫力並預防便秘。只要挑選當季新鮮水果、洗淨後在室溫下適量食用，完全不需要全部煮爛或禁吃喔！'
  },
  {
    id: 4,
    isDouble: true,
    image: 'assets/q4_breastfeeding.jpg',
    question: '第 4 題：坐月子要大量進補，多吃麻油、酒類料理，才有奶水？',
    correctText: '母乳分泌主要與寶寶吸吮、哺乳頻率及乳汁移出情況有關，並非吃越多麻油雞或酒類料理奶水就越多。且酒精可能進入母乳，哺乳期間應避免飲酒及含酒料理，應以均衡營養、適量喝水為原則。',
    traps: [
      '正確，酒精能促進血液循環，是發奶最快的方法。',
      '奶水完全取決於媽媽吃了多少高熱量補品，喝越多麻油湯奶水越多。',
      '只要在哺乳前一小時喝少量酒類料理，就不會影響寶寶。'
    ],
    explanation: '發奶的關鍵是「寶寶多吸吮、定時有效移出乳汁」加上「媽媽心情放鬆、水分與營養均衡」。酒精會進入乳汁影響寶寶睡眠與神經發育，因此哺乳期料理建議用無酒烹調！'
  },
  {
    id: 5,
    isDouble: false,
    image: 'assets/q5_milk.jpg',
    question: '第 5 題：坐月子不能喝牛奶？',
    correctText: '沒有乳糖不耐或其他不適情況時，可以適量飲用牛奶，補充蛋白質及鈣質。',
    traps: [
      '牛奶性質偏寒，產婦喝了會導致腰痠背痛。',
      '牛奶會讓寶寶未來容易過敏，因此產後必須完全禁喝。',
      '喝牛奶會造成塞奶，坐月子只能喝豆漿或魚湯。'
    ],
    explanation: '懷孕與哺乳期間會流失大量鈣質，牛奶是極佳的優質蛋白質與鈣質來源！只要媽媽本身喝了不會腹瀉或不適，適量飲用牛奶反而能幫助骨骼健康與體力恢復。'
  }
];

// ==========================================================
// 狀態管理
// ==========================================================
const state = {
  mode: 'single', // 'single' | 'multi'
  playerNames: ['媽媽', '爸爸', '婆婆'],
  players: [], // { name, score, streak, maxStreak, history: [...] }
  currentQIndex: 0,
  currentTurnPlayerIdx: 0,
  shuffledOptions: [], // [{ text, isCorrect }]
  timerId: null,
  timeLeft: QUESTION_TIME,
  questionStartTime: 0,
  isAnswered: false,
  soundEnabled: true,
  audioUnlocked: false,
  showAllReview: false,
  activeReviewPlayerIdx: 0
};

// ==========================================================
// DOM 元素參照
// ==========================================================
const el = {
  screens: {
    lobby: document.getElementById('lobbyScreen'),
    multiSetup: document.getElementById('multiSetupScreen'),
    handoff: document.getElementById('handoffScreen'),
    intro: document.getElementById('questionIntroScreen'),
    question: document.getElementById('questionScreen'),
    roundLb: document.getElementById('roundLeaderboardScreen'),
    result: document.getElementById('resultScreen')
  },
  hudModeBadge: document.getElementById('hudModeBadge'),
  progressSegs: document.querySelectorAll('.progress-seg'),
  soundToggleBtn: document.getElementById('soundToggleBtn'),
  soundIcon: document.getElementById('soundIcon'),
  soundLabel: document.getElementById('soundLabel'),

  modeSingleBtn: document.getElementById('modeSingleBtn'),
  modeMultiBtn: document.getElementById('modeMultiBtn'),
  startGameBtn: document.getElementById('startGameBtn'),

  countBtns: document.querySelectorAll('.count-btn'),
  addPlayerBtn: document.getElementById('addPlayerBtn'),
  playerCountBadge: document.getElementById('playerCountBadge'),
  playerInputs: document.getElementById('playerInputs'),
  backToLobbyBtn: document.getElementById('backToLobbyBtn'),
  confirmMultiStartBtn: document.getElementById('confirmMultiStartBtn'),

  handoffQBadge: document.getElementById('handoffQBadge'),
  handoffPlayerName: document.getElementById('handoffPlayerName'),
  playerReadyBtn: document.getElementById('playerReadyBtn'),

  introQBadge: document.getElementById('introQBadge'),
  introDoubleBadge: document.getElementById('introDoubleBadge'),
  introQText: document.getElementById('introQText'),
  introLoaderFill: document.getElementById('introLoaderFill'),

  qNumberBadge: document.getElementById('qNumberBadge'),
  qPlayerTag: document.getElementById('qPlayerTag'),
  qDoubleBadge: document.getElementById('qDoubleBadge'),
  qScorePill: document.getElementById('qScorePill'),
  qStreakPill: document.getElementById('qStreakPill'),
  timerWrap: document.getElementById('timerWrap'),
  timerBarFill: document.getElementById('timerBarFill'),
  timerCircle: document.getElementById('timerCircle'),
  qIllustration: document.getElementById('qIllustration'),
  qText: document.getElementById('qText'),
  optBtns: document.querySelectorAll('.opt-btn'),
  singleFeedbackBar: document.getElementById('singleFeedbackBar'),
  singleFeedbackStatus: document.getElementById('singleFeedbackStatus'),
  nextQuestionBtn: document.getElementById('nextQuestionBtn'),

  lbCorrectText: document.getElementById('lbCorrectText'),
  lbDistBars: document.getElementById('lbDistBars'),
  roundLeaderboardList: document.getElementById('roundLeaderboardList'),
  lbNextBtn: document.getElementById('lbNextBtn'),

  confettiLayer: document.getElementById('confettiLayer'),
  podiumStatusHint: document.getElementById('podiumStatusHint'),
  podiumStage: document.getElementById('podiumStage'),
  singleResultSummary: document.getElementById('singleResultSummary'),
  resultDetailsWrap: document.getElementById('resultDetailsWrap'),
  rankEmoji: document.getElementById('rankEmoji'),
  rankTitle: document.getElementById('rankTitle'),
  finalScoreNum: document.getElementById('finalScoreNum'),
  finalPercentPill: document.getElementById('finalPercentPill'),
  rankComment: document.getElementById('rankComment'),
  multiFinalBoard: document.getElementById('multiFinalBoard'),
  multiFinalList: document.getElementById('multiFinalList'),
  fbShareBtn: document.getElementById('fbShareBtn'),
  playAgainBtn: document.getElementById('playAgainBtn'),
  copyToast: document.getElementById('copyToast'),

  reviewPlayerTabs: document.getElementById('reviewPlayerTabs'),
  allCorrectBanner: document.getElementById('allCorrectBanner'),
  toggleAllReviewBtn: document.getElementById('toggleAllReviewBtn'),
  reviewList: document.getElementById('reviewList'),

  lobbyAudio: document.getElementById('lobbyAudio'),
  countdownAudio: document.getElementById('countdownAudio'),
  podiumAudio: document.getElementById('podiumAudio'),
  incorrectAudio: document.getElementById('incorrectAudio'),
  gongAudio: document.getElementById('gongAudio')
};

// ==========================================================
// 音效與音樂引擎（MP4 背景音軌 + Web Audio API 互動音效）
// ==========================================================
let audioCtx = null;

function ensureAudioCtx() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function playTone(freq, duration, type = 'sine', volume = 0.14, delay = 0) {
  if (!state.soundEnabled) return;
  ensureAudioCtx();
  if (!audioCtx) return;

  const now = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

const sfx = {
  click() {
    playTone(580, 0.08, 'triangle', 0.12);
  },
  gong() {
    if (!state.soundEnabled || !el.gongAudio) return;
    try {
      el.gongAudio.pause();
      el.gongAudio.currentTime = 2.0;
      el.gongAudio.volume = 0.7;
      el.gongAudio.play().catch(() => {
        playTone(580, 0.08, 'triangle', 0.12);
      });
    } catch (_) {
      playTone(580, 0.08, 'triangle', 0.12);
    }
  },
  correct() {
    // 類 Kahoot! 清脆明亮、歡快上揚的答對提示音（約 0.75 秒）
    if (!state.soundEnabled) return;
    const notes = [
      { freq: 587.33, delay: 0.0, dur: 0.12, vol: 0.18 },   // D5
      { freq: 739.99, delay: 0.075, dur: 0.12, vol: 0.18 }, // F#5
      { freq: 880.0, delay: 0.15, dur: 0.14, vol: 0.2 },    // A5
      { freq: 1174.66, delay: 0.23, dur: 0.48, vol: 0.22 }  // D6（明亮尾音）
    ];
    notes.forEach((n) => {
      playTone(n.freq, n.dur, 'sine', n.vol, n.delay);
      playTone(n.freq * 2, n.dur * 0.75, 'triangle', n.vol * 0.35, n.delay);
    });
  },
  wrong() {
    if (!state.soundEnabled) return;
    if (el.incorrectAudio) {
      try {
        el.incorrectAudio.pause();
        el.incorrectAudio.currentTime = 2.4;
        el.incorrectAudio.volume = 0.75;
        el.incorrectAudio.play().catch(() => {
          playTone(220, 0.18, 'sawtooth', 0.1, 0);
          playTone(175, 0.28, 'sawtooth', 0.1, 0.14);
        });
        setTimeout(() => {
          if (el.incorrectAudio && !el.incorrectAudio.paused) {
            el.incorrectAudio.pause();
          }
        }, 2600);
        return;
      } catch (_) {}
    }
    playTone(220, 0.18, 'sawtooth', 0.1, 0);
    playTone(175, 0.28, 'sawtooth', 0.1, 0.14);
  },
  tick() {
    playTone(880, 0.05, 'sine', 0.08);
  },
  fanfare() {
    playTone(523.25, 0.14, 'triangle', 0.16, 0);
    playTone(659.25, 0.14, 'triangle', 0.16, 0.12);
    playTone(783.99, 0.14, 'triangle', 0.16, 0.24);
    playTone(1046.5, 0.42, 'triangle', 0.2, 0.36);
  }
};

function stopAllBgm() {
  el.lobbyAudio.pause();
  el.countdownAudio.pause();
  el.podiumAudio.pause();
  el.incorrectAudio.pause();
  el.gongAudio.pause();
}

function playLobbyBgm() {
  if (!state.soundEnabled || !state.audioUnlocked) return;
  el.countdownAudio.pause();
  el.podiumAudio.pause();
  el.lobbyAudio.volume = 0.45;
  if (el.lobbyAudio.paused) {
    if (el.lobbyAudio.currentTime < 1.8) {
      el.lobbyAudio.currentTime = 2.0;
    }
    el.lobbyAudio.play().catch(() => {});
  }
}

function playCountdownBgm() {
  if (!state.soundEnabled || !state.audioUnlocked) return;
  el.lobbyAudio.pause();
  el.podiumAudio.pause();
  el.countdownAudio.volume = 0.52;
  el.countdownAudio.playbackRate = 1.0;
  try {
    el.countdownAudio.currentTime = 8.5;
  } catch (_) {}
  el.countdownAudio.play().catch(() => {});
}

function playPodiumBgm() {
  if (!state.soundEnabled || !state.audioUnlocked) return;
  el.lobbyAudio.pause();
  el.countdownAudio.pause();
  el.podiumAudio.volume = 0.55;
  try {
    el.podiumAudio.currentTime = 1.0;
  } catch (_) {}
  el.podiumAudio.play().catch(() => {});
}

function updateSoundButtonUI() {
  if (state.soundEnabled) {
    el.soundIcon.textContent = '🔊';
    el.soundLabel.textContent = '音效開';
    el.soundToggleBtn.classList.remove('muted');
  } else {
    el.soundIcon.textContent = '🔇';
    el.soundLabel.textContent = '靜音中';
    el.soundToggleBtn.classList.add('muted');
  }
}

// ==========================================================
// 畫面切換與進度條
// ==========================================================
function showScreen(name) {
  Object.values(el.screens).forEach((s) => s.classList.remove('active'));
  el.screens[name].classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateProgressBar(currentIdx, finished = false) {
  el.progressSegs.forEach((seg, idx) => {
    seg.classList.remove('active', 'done');
    if (finished || idx < currentIdx) {
      seg.classList.add('done');
    } else if (idx === currentIdx) {
      seg.classList.add('active');
    }
  });
}

// ==========================================================
// 計分、連勝與階級公式
// ==========================================================
function getStreakBonus(streak) {
  if (streak >= 5) return 500;
  if (streak === 4) return 300;
  if (streak === 3) return 200;
  if (streak === 2) return 100;
  return 0;
}

function getRankInfo(percent) {
  if (percent >= 100) {
    return {
      emoji: '👑',
      title: '月子知識王',
      comment: '太強了！滿分神速破關，你就是全家最可靠的產後照護百科全書！'
    };
  }
  if (percent >= 75) {
    return {
      emoji: '🏅',
      title: '月子高手',
      comment: '觀念非常紮實！再快一點點就能奪下滿分知識王寶座囉！'
    };
  }
  if (percent >= 50) {
    return {
      emoji: '⭐',
      title: '月子達人',
      comment: '表現很棒！已經破解大半迷思，記得看看解析報告把細節補齊喔！'
    };
  }
  if (percent >= 25) {
    return {
      emoji: '📖',
      title: '月子學徒',
      comment: '還有進步空間～快透過下方迷思解析，和家人一起更新正確飲食觀念！'
    };
  }
  return {
    emoji: '🌱',
    title: '月子新手',
    comment: '別氣餒！很多長輩流傳的說法其實都是迷思，看完解析下次一定拿高分！'
  };
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// ==========================================================
// 初始化玩家與多人設定
// ==========================================================
function syncPlayerNamesFromInputs() {
  const inputs = el.playerInputs.querySelectorAll('input');
  if (inputs.length > 0) {
    state.playerNames = Array.from(inputs).map((inp, idx) => inp.value || `玩家 ${idx + 1}`);
  }
}

function renderPlayerInputs() {
  el.playerInputs.innerHTML = '';
  const count = state.playerNames.length;
  el.playerCountBadge.textContent = `目前共 ${count} 位玩家（不限人數）`;

  el.countBtns.forEach((btn) => {
    btn.classList.toggle('selected', Number(btn.dataset.count) === count);
  });

  state.playerNames.forEach((name, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'player-input-item';
    const removeBtnHtml = count > 2
      ? `<button type="button" class="player-remove-btn" data-remove-idx="${i}" aria-label="移除玩家">✕</button>`
      : '';
    wrap.innerHTML = `
      ${removeBtnHtml}
      <label for="playerName${i}">玩家 ${i + 1} 暱稱</label>
      <input id="playerName${i}" type="text" maxlength="12" value="${name}" placeholder="請輸入暱稱" />
    `;
    el.playerInputs.appendChild(wrap);
  });

  el.playerInputs.querySelectorAll('.player-remove-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      sfx.click();
      syncPlayerNamesFromInputs();
      const idx = Number(btn.dataset.removeIdx);
      if (state.playerNames.length > 2) {
        state.playerNames.splice(idx, 1);
        renderPlayerInputs();
      }
    });
  });
}

function createPlayers(names) {
  return names.map((name, idx) => ({
    id: idx,
    name: name.trim() || '玩家',
    score: 0,
    streak: 0,
    maxStreak: 0,
    lastRoundPoints: 0,
    prevRank: null,
    history: []
  }));
}

// ==========================================================
// 題目載入與計時器
// ==========================================================
function prepareQuestionOptions(q) {
  const raw = [
    { text: q.correctText, isCorrect: true },
    ...q.traps.map((t) => ({ text: t, isCorrect: false }))
  ];
  state.shuffledOptions = shuffleArray(raw);
}

function showQuestionIntroThenStart() {
  const q = QUESTIONS[state.currentQIndex];
  updateProgressBar(state.currentQIndex);
  el.introQBadge.textContent = `第 ${state.currentQIndex + 1} / ${QUESTIONS.length} 題`;
  el.introDoubleBadge.classList.toggle('hidden', !q.isDouble);
  el.introQText.textContent = q.question;

  el.introLoaderFill.classList.remove('running');
  void el.introLoaderFill.offsetWidth; // 觸發重繪重設動畫
  el.introLoaderFill.classList.add('running');

  showScreen('intro');
  setTimeout(() => {
    if (el.screens.intro.classList.contains('active')) {
      startQuestionForCurrentTurn();
    }
  }, 2200);
}

function startQuestionForCurrentTurn() {
  const q = QUESTIONS[state.currentQIndex];
  const player = state.players[state.currentTurnPlayerIdx];

  state.isAnswered = false;
  state.timeLeft = QUESTION_TIME;

  updateProgressBar(state.currentQIndex);
  el.qNumberBadge.textContent = `第 ${state.currentQIndex + 1} / ${QUESTIONS.length} 題`;
  el.qDoubleBadge.classList.toggle('hidden', !q.isDouble);

  if (state.mode === 'multi') {
    el.qPlayerTag.classList.remove('hidden');
    el.qPlayerTag.textContent = `目前作答：${player.name}`;
  } else {
    el.qPlayerTag.classList.add('hidden');
  }

  el.qScorePill.textContent = `總分：${player.score}`;
  if (player.streak >= 2) {
    el.qStreakPill.classList.remove('hidden');
    el.qStreakPill.textContent = `🔥 ${player.streak} 連勝`;
  } else {
    el.qStreakPill.classList.add('hidden');
  }

  el.qIllustration.src = q.image;
  el.qIllustration.alt = q.question;
  el.qText.textContent = q.question;

  // 填入四色選項按鈕
  el.optBtns.forEach((btn, idx) => {
    btn.disabled = false;
    btn.classList.remove('dimmed', 'correct-reveal', 'wrong-picked');
    btn.querySelector('.opt-label').textContent = state.shuffledOptions[idx].text;
    btn.querySelector('.opt-mark').textContent = '';
  });

  el.singleFeedbackBar.classList.add('hidden');
  el.timerWrap.classList.remove('urgent');
  el.timerBarFill.style.width = '100%';
  el.timerCircle.textContent = QUESTION_TIME;

  showScreen('question');
  playCountdownBgm();

  // 啟動高精準倒數計時器
  clearInterval(state.timerId);
  state.questionStartTime = performance.now();
  let lastWholeSec = QUESTION_TIME;

  state.timerId = setInterval(() => {
    const elapsed = (performance.now() - state.questionStartTime) / 1000;
    const remaining = Math.max(0, QUESTION_TIME - elapsed);
    state.timeLeft = remaining;

    const pct = (remaining / QUESTION_TIME) * 100;
    el.timerBarFill.style.width = `${pct}%`;

    const wholeSec = Math.ceil(remaining);
    el.timerCircle.textContent = wholeSec;

    // 最後 5 秒加強緊湊感
    if (remaining <= 5 && remaining > 0) {
      el.timerWrap.classList.add('urgent');
      if (state.soundEnabled && el.countdownAudio && !el.countdownAudio.paused) {
        el.countdownAudio.playbackRate = 1.12;
      }
      if (wholeSec < lastWholeSec) {
        sfx.tick();
      }
    }
    lastWholeSec = wholeSec;

    if (remaining <= 0) {
      clearInterval(state.timerId);
      handleAnswer(-1); // 超時
    }
  }, 50);
}

function handleAnswer(slotIdx) {
  if (state.isAnswered) return;
  state.isAnswered = true;
  clearInterval(state.timerId);

  el.countdownAudio.pause();
  el.countdownAudio.playbackRate = 1.0;

  const q = QUESTIONS[state.currentQIndex];
  const player = state.players[state.currentTurnPlayerIdx];
  const timedOut = slotIdx === -1;
  const pickedOption = timedOut ? null : state.shuffledOptions[slotIdx];
  const isCorrect = Boolean(pickedOption && pickedOption.isCorrect);

  let basePoints = 0;
  let streakBonus = 0;

  if (isCorrect) {
    // 依據剩餘時間計算 500 ~ 1000 分
    const speedRatio = Math.max(0, Math.min(1, state.timeLeft / QUESTION_TIME));
    basePoints = Math.round(500 + 500 * speedRatio);
    if (q.isDouble) {
      basePoints *= 2;
    }
    player.streak += 1;
    player.maxStreak = Math.max(player.maxStreak, player.streak);
    streakBonus = getStreakBonus(player.streak);
  } else {
    player.streak = 0;
  }

  const totalRoundPoints = basePoints + streakBonus;
  player.score += totalRoundPoints;
  player.lastRoundPoints = totalRoundPoints;

  player.history.push({
    qId: q.id,
    question: q.question,
    isDouble: q.isDouble,
    isCorrect,
    timedOut,
    pickedSlot: slotIdx,
    pickedText: timedOut ? '（未在時間內作答）' : pickedOption.text,
    correctText: q.correctText,
    explanation: q.explanation,
    points: totalRoundPoints,
    streakBonus
  });

  // 鎖定按鈕
  el.optBtns.forEach((btn) => {
    btn.disabled = true;
  });

  if (state.mode === 'single') {
    // 單人模式：即時揭曉答案與分數
    sfx.gong();
    el.optBtns.forEach((btn, idx) => {
      const opt = state.shuffledOptions[idx];
      if (opt.isCorrect) {
        btn.classList.add('correct-reveal');
        btn.querySelector('.opt-mark').textContent = '✓';
      } else if (idx === slotIdx) {
        btn.classList.add('wrong-picked');
        btn.querySelector('.opt-mark').textContent = '✕';
      } else {
        btn.classList.add('dimmed');
      }
    });

    el.qScorePill.textContent = `總分：${player.score}`;
    if (player.streak >= 2) {
      el.qStreakPill.classList.remove('hidden');
      el.qStreakPill.textContent = `🔥 ${player.streak} 連勝`;
    } else {
      el.qStreakPill.classList.add('hidden');
    }

    el.singleFeedbackBar.classList.remove('hidden');
    el.singleFeedbackStatus.className = `feedback-status ${isCorrect ? 'is-correct' : 'is-wrong'}`;

    if (isCorrect) {
      sfx.correct();
      const bonusNote = streakBonus > 0 ? `（含 ${player.streak} 連勝 +${streakBonus}）` : '';
      el.singleFeedbackStatus.textContent = `✅ 答對了！本題獲得 +${totalRoundPoints} 分 ${bonusNote}`;
    } else if (timedOut) {
      sfx.wrong();
      el.singleFeedbackStatus.textContent = '⏰ 時間到！本題得 0 分，連勝歸零。';
    } else {
      sfx.wrong();
      el.singleFeedbackStatus.textContent = '❌ 這是常見迷思喔！本題得 0 分，連勝歸零。';
    }

    el.nextQuestionBtn.textContent =
      state.currentQIndex < QUESTIONS.length - 1 ? '下一題 ➔' : '查看成績與迷思解析 🏆';
  } else {
    // 多人模式：盲選記錄後，立即進入下一位玩家交接或本題排行榜
    sfx.gong();
    if (state.currentTurnPlayerIdx < state.players.length - 1) {
      state.currentTurnPlayerIdx += 1;
      showHandoffScreen();
    } else {
      showRoundLeaderboard();
    }
  }
}

function showHandoffScreen() {
  const player = state.players[state.currentTurnPlayerIdx];
  el.handoffQBadge.textContent = `第 ${state.currentQIndex + 1} / ${QUESTIONS.length} 題`;
  el.handoffPlayerName.textContent = player.name;
  playLobbyBgm();
  showScreen('handoff');
}

function showRoundLeaderboard() {
  const q = QUESTIONS[state.currentQIndex];
  el.lbCorrectText.textContent = q.correctText;

  // 繪製 4 色作答分佈長條圖
  const counts = [0, 0, 0, 0];
  state.players.forEach((p) => {
    const last = p.history[p.history.length - 1];
    if (last && last.pickedSlot >= 0 && last.pickedSlot < 4) {
      counts[last.pickedSlot] += 1;
    }
  });
  const maxCount = Math.max(1, ...counts);
  el.lbDistBars.innerHTML = '';
  state.shuffledOptions.forEach((opt, idx) => {
    const hPct = Math.round((counts[idx] / maxCount) * 100);
    const col = document.createElement('div');
    col.className = 'dist-col';
    col.innerHTML = `
      <div class="dist-bar-wrap">
        <div class="dist-bar c${idx}" style="height: ${Math.max(16, hPct)}%;"></div>
      </div>
      <span class="dist-label">${SHAPES[idx]} ${counts[idx]}人 ${opt.isCorrect ? '✓' : ''}</span>
    `;
    el.lbDistBars.appendChild(col);
  });

  const sorted = [...state.players].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.prevRank !== null && b.prevRank !== null) return a.prevRank - b.prevRank;
    return a.id - b.id;
  });

  el.roundLeaderboardList.innerHTML = '';
  const rowElements = [];

  sorted.forEach((p, idx) => {
    const newRank = idx + 1;
    const oldRank = p.prevRank;
    const diff = oldRank !== null ? oldRank - newRank : 0;

    let rankDeltaHtml = '';
    if (oldRank !== null) {
      if (diff > 0) {
        rankDeltaHtml = `<span class="rank-delta up">▲ +${diff}</span>`;
      } else if (diff < 0) {
        rankDeltaHtml = `<span class="rank-delta down">▼ ${Math.abs(diff)}</span>`;
      } else {
        rankDeltaHtml = `<span class="rank-delta same">—</span>`;
      }
    }

    const row = document.createElement('div');
    row.className = `lb-row ${idx === 0 ? 'top-1' : ''} ${diff > 0 ? 'overtake-up' : ''}`;
    const streakHtml = p.streak >= 2 ? `<small style="color:#ea580c;"> 🔥${p.streak}連勝</small>` : '';
    row.innerHTML = `
      <div class="lb-left">
        <span class="lb-rank-badge">${newRank}</span>
        <span>${p.name}${streakHtml}</span>
        ${rankDeltaHtml}
      </div>
      <div class="lb-right">
        <div class="lb-total">${p.score} 分</div>
        <div class="lb-delta ${p.lastRoundPoints > 0 ? 'plus' : 'zero'}">
          ${p.lastRoundPoints > 0 ? `本題 +${p.lastRoundPoints}` : '本題 +0'}
        </div>
      </div>
    `;

    el.roundLeaderboardList.appendChild(row);
    rowElements.push({ row, oldRank, newRank });
    p.prevRank = newRank;
  });

  showScreen('roundLb');

  // 若有排名變動，執行平滑上下移動動畫（FLIP 位移）
  const hasMovement = rowElements.some((item) => item.oldRank !== null && item.oldRank !== item.newRank);
  if (hasMovement) {
    const firstRow = rowElements[0]?.row;
    const stepH = (firstRow && firstRow.getBoundingClientRect().height > 0)
      ? firstRow.getBoundingClientRect().height + 10
      : 72;
    rowElements.forEach(({ row, oldRank, newRank }) => {
      if (oldRank !== null && oldRank !== newRank) {
        const offsetY = (oldRank - newRank) * stepH;
        row.style.transition = 'none';
        row.style.transform = `translateY(${offsetY}px)`;
      }
    });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        rowElements.forEach(({ row, oldRank, newRank }) => {
          if (oldRank !== null && oldRank !== newRank) {
            row.style.transition = 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)';
            row.style.transform = 'translateY(0)';
          }
        });
      });
    });
  }

  el.lbNextBtn.textContent =
    state.currentQIndex < QUESTIONS.length - 1 ? '前往下一題 ➔' : '結算家庭冠軍與解析 🏆';

  sfx.correct();
  playLobbyBgm();
}

function advanceAfterQuestion() {
  if (state.currentQIndex < QUESTIONS.length - 1) {
    state.currentQIndex += 1;
    state.currentTurnPlayerIdx = 0;
    prepareQuestionOptions(QUESTIONS[state.currentQIndex]);
    if (state.mode === 'multi') {
      showHandoffScreen();
    } else {
      showQuestionIntroThenStart();
    }
  } else {
    showFinalResult();
  }
}

// ==========================================================
// 最終結算、階級評定與錯題解析報告
// ==========================================================
function showFinalResult() {
  updateProgressBar(QUESTIONS.length, true);
  playPodiumBgm();

  const sortedPlayers = [...state.players].sort((a, b) => b.score - a.score);
  const topPlayer = sortedPlayers[0];
  const percent = Math.min(100, Math.round((topPlayer.score / MAX_POSSIBLE_SCORE) * 100));
  const rank = getRankInfo(percent);

  // 產生彩帶動畫
  el.confettiLayer.innerHTML = '';
  const confettiColors = ['#e21b3c', '#1368ce', '#d89e00', '#26890c', '#a855f7'];
  for (let i = 0; i < 18; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${(i * 5.6) % 100}%`;
    piece.style.background = confettiColors[i % confettiColors.length];
    piece.style.animationDelay = `${(i * 0.16) % 2.2}s`;
    el.confettiLayer.appendChild(piece);
  }

  // 多人模式：從第 3 名 → 第 2 名 → 第 1 名依序揭曉頒獎台
  if (state.mode === 'multi') {
    el.podiumStage.classList.remove('hidden');
    el.podiumStatusHint.classList.remove('hidden');
    el.resultDetailsWrap.classList.add('ceremony-wait');
    el.podiumStage.innerHTML = '';

    const order = [
      { idx: 1, cls: 'p2', medal: '🥈', label: '第 2 名' },
      { idx: 0, cls: 'p1', medal: '🥇', label: '第 1 名' },
      { idx: 2, cls: 'p3', medal: '🥉', label: '第 3 名' }
    ];
    const colMap = {};
    order.forEach((slot) => {
      const p = sortedPlayers[slot.idx];
      if (!p) return;
      const col = document.createElement('div');
      col.className = `podium-col ${slot.cls}`;
      col.innerHTML = `
        <div class="podium-rank-label">${slot.label}</div>
        <div class="podium-name">${p.name}</div>
        <div class="podium-pts">${p.score} 分</div>
        <div class="podium-block">${slot.medal}</div>
      `;
      el.podiumStage.appendChild(col);
      colMap[slot.idx] = { col, p, label: slot.label, medal: slot.medal };
    });

    // 依序從 3 -> 2 -> 1 揭曉
    const revealSequence = [2, 1, 0].filter((i) => Boolean(colMap[i]));
    el.podiumStatusHint.textContent = '🥁 頒獎典禮開始！準備揭曉前三名...';

    revealSequence.forEach((rankIdx, stepIdx) => {
      const delayMs = 500 + stepIdx * 1500;
      setTimeout(() => {
        if (!el.screens.result.classList.contains('active')) return;
        const entry = colMap[rankIdx];
        entry.col.classList.add('revealed');
        el.podiumStatusHint.textContent = rankIdx === 0
          ? `${entry.medal} ${entry.label}：【${entry.p.name}】（總冠軍！）`
          : `${entry.medal} ${entry.label}：【${entry.p.name}】`;

        if (rankIdx === 0) {
          sfx.fanfare();
          el.resultDetailsWrap.classList.remove('ceremony-wait');
        } else {
          playTone(rankIdx === 2 ? 523.25 : 659.25, 0.22, 'triangle', 0.16);
        }
      }, delayMs);
    });
  } else {
    el.podiumStage.classList.add('hidden');
    el.podiumStatusHint.classList.add('hidden');
    el.resultDetailsWrap.classList.remove('ceremony-wait');
    sfx.fanfare();
  }

  el.rankEmoji.textContent = rank.emoji;
  if (state.mode === 'multi') {
    el.singleResultSummary.classList.add('hidden');
    el.multiFinalBoard.classList.remove('hidden');
    el.multiFinalList.innerHTML = '';
    sortedPlayers.forEach((p, idx) => {
      const pPercent = Math.min(100, Math.round((p.score / MAX_POSSIBLE_SCORE) * 100));
      const pRank = getRankInfo(pPercent);
      const item = document.createElement('div');
      item.className = `lb-row ${idx === 0 ? 'top-1' : ''}`;
      item.style.marginBottom = '8px';
      item.innerHTML = `
        <div class="lb-left">
          <span class="lb-rank-badge">${idx + 1}</span>
          <span>${p.name} · ${pRank.emoji} ${pRank.title}</span>
        </div>
        <div class="lb-right">
          <div class="lb-total">${p.score} 分</div>
          <div class="lb-delta plus">百分制 ${pPercent} 分</div>
        </div>
      `;
      el.multiFinalList.appendChild(item);
    });
  } else {
    el.singleResultSummary.classList.remove('hidden');
    el.rankTitle.textContent = rank.title;
    el.multiFinalBoard.classList.add('hidden');
  }

  el.finalScoreNum.textContent = topPlayer.score;
  el.finalPercentPill.textContent = `百分制：${percent} 分`;
  el.rankComment.textContent = rank.comment;

  // 錯題解析標籤切換（多人模式可切換看每位家人的錯題）
  state.activeReviewPlayerIdx = 0;
  state.showAllReview = false;

  if (state.mode === 'multi') {
    el.reviewPlayerTabs.classList.remove('hidden');
    el.reviewPlayerTabs.innerHTML = '';
    state.players.forEach((p, idx) => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = `review-tab-btn ${idx === 0 ? 'active' : ''}`;
      tab.textContent = p.name;
      tab.addEventListener('click', () => {
        state.activeReviewPlayerIdx = idx;
        state.showAllReview = false;
        document.querySelectorAll('.review-tab-btn').forEach((b, bIdx) => {
          b.classList.toggle('active', bIdx === idx);
        });
        renderReviewReport();
      });
      el.reviewPlayerTabs.appendChild(tab);
    });
  } else {
    el.reviewPlayerTabs.classList.add('hidden');
  }

  renderReviewReport();
  showScreen('result');
}

function renderReviewReport() {
  const player = state.players[state.activeReviewPlayerIdx];
  const wrongItems = player.history.filter((h) => !h.isCorrect);

  el.reviewList.innerHTML = '';

  if (wrongItems.length === 0) {
    el.allCorrectBanner.classList.remove('hidden');
    el.toggleAllReviewBtn.textContent = state.showAllReview
      ? '收合全部 5 題重點複習 ▲'
      : '展開全部 5 題重點複習 ▼';

    if (!state.showAllReview) {
      return;
    }
  } else {
    el.allCorrectBanner.classList.add('hidden');
  }

  const itemsToRender = wrongItems.length === 0 ? player.history : wrongItems;

  itemsToRender.forEach((item) => {
    const card = document.createElement('div');
    card.className = `review-item ${item.isCorrect ? '' : 'is-wrong'}`;
    const statusBadge = item.isCorrect
      ? '<span class="review-badge correct">✓ 答對</span>'
      : `<span class="review-badge wrong">${item.timedOut ? '⏰ 超時' : '✕ 迷思陷阱'}</span>`;

    const doubleTag = item.isDouble ? '（★ 雙倍計分題）' : '';

    card.innerHTML = `
      <div class="review-q-title">${statusBadge}${item.question}${doubleTag}</div>
      <div class="review-compare">
        ${item.isCorrect ? '' : `<div class="myth-choice"><strong>您選擇的迷思答案：</strong>${item.pickedText}</div>`}
        <div class="truth-choice"><strong>正確的衛教觀念：</strong>${item.correctText}</div>
      </div>
      <div class="review-explain">💡 <strong>白話解析：</strong>${item.explanation}</div>
    `;
    el.reviewList.appendChild(card);
  });
}

// ==========================================================
// 事件綁定
// ==========================================================
el.modeSingleBtn.addEventListener('click', () => {
  sfx.click();
  state.mode = 'single';
  el.modeSingleBtn.classList.add('selected');
  el.modeMultiBtn.classList.remove('selected');
  el.hudModeBadge.textContent = '單人挑戰模式';
});

el.modeMultiBtn.addEventListener('click', () => {
  sfx.click();
  state.mode = 'multi';
  el.modeMultiBtn.classList.add('selected');
  el.modeSingleBtn.classList.remove('selected');
  el.hudModeBadge.textContent = '家庭多人 PK 賽';
});

el.soundToggleBtn.addEventListener('click', () => {
  state.audioUnlocked = true;
  state.soundEnabled = !state.soundEnabled;
  updateSoundButtonUI();

  if (!state.soundEnabled) {
    stopAllBgm();
  } else {
    sfx.click();
    if (el.screens.question.classList.contains('active') && !state.isAnswered) {
      playCountdownBgm();
    } else if (el.screens.result.classList.contains('active')) {
      playPodiumBgm();
    } else {
      playLobbyBgm();
    }
  }
});

el.startGameBtn.addEventListener('click', () => {
  state.audioUnlocked = true;
  sfx.gong();
  playLobbyBgm();

  if (state.mode === 'single') {
    state.players = createPlayers(['挑戰者']);
    state.currentQIndex = 0;
    state.currentTurnPlayerIdx = 0;
    prepareQuestionOptions(QUESTIONS[0]);
    showQuestionIntroThenStart();
  } else {
    renderPlayerInputs();
    showScreen('multiSetup');
  }
});

el.countBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    sfx.click();
    syncPlayerNamesFromInputs();
    const targetCount = Number(btn.dataset.count);
    const nextNames = [];
    for (let i = 0; i < targetCount; i++) {
      nextNames.push(state.playerNames[i] || DEFAULT_NICKNAMES[i] || `玩家 ${i + 1}`);
    }
    state.playerNames = nextNames;
    renderPlayerInputs();
  });
});

el.addPlayerBtn.addEventListener('click', () => {
  sfx.click();
  syncPlayerNamesFromInputs();
  const nextIdx = state.playerNames.length;
  state.playerNames.push(DEFAULT_NICKNAMES[nextIdx] || `玩家 ${nextIdx + 1}`);
  renderPlayerInputs();
  el.playerInputs.scrollTop = el.playerInputs.scrollHeight;
});

el.backToLobbyBtn.addEventListener('click', () => {
  sfx.click();
  showScreen('lobby');
});

el.confirmMultiStartBtn.addEventListener('click', () => {
  sfx.gong();
  syncPlayerNamesFromInputs();
  state.players = createPlayers(state.playerNames);
  state.currentQIndex = 0;
  state.currentTurnPlayerIdx = 0;
  prepareQuestionOptions(QUESTIONS[0]);
  showHandoffScreen();
});

el.playerReadyBtn.addEventListener('click', () => {
  sfx.click();
  startQuestionForCurrentTurn();
});

el.optBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const slotIdx = Number(btn.dataset.slot);
    handleAnswer(slotIdx);
  });
});

el.nextQuestionBtn.addEventListener('click', () => {
  sfx.click();
  advanceAfterQuestion();
});

el.lbNextBtn.addEventListener('click', () => {
  sfx.click();
  advanceAfterQuestion();
});

el.toggleAllReviewBtn.addEventListener('click', () => {
  sfx.click();
  state.showAllReview = !state.showAllReview;
  renderReviewReport();
});

el.playAgainBtn.addEventListener('click', () => {
  sfx.click();
  updateProgressBar(-1, false);
  playLobbyBgm();
  showScreen('lobby');
});

el.fbShareBtn.addEventListener('click', () => {
  sfx.click();
  const sortedPlayers = [...state.players].sort((a, b) => b.score - a.score);
  const topPlayer = sortedPlayers[0];
  const percent = Math.min(100, Math.round((topPlayer.score / MAX_POSSIBLE_SCORE) * 100));
  const rank = getRankInfo(percent);

  // 產生彩帶動畫
  el.confettiLayer.innerHTML = '';
  const confettiColors = ['#e21b3c', '#1368ce', '#d89e00', '#26890c', '#a855f7'];
  for (let i = 0; i < 18; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${(i * 5.6) % 100}%`;
    piece.style.background = confettiColors[i % confettiColors.length];
    piece.style.animationDelay = `${(i * 0.16) % 2.2}s`;
    el.confettiLayer.appendChild(piece);
  }

  // 多人模式：從第 3 名 → 第 2 名 → 第 1 名依序揭曉頒獎台
  if (state.mode === 'multi') {
    el.podiumStage.classList.remove('hidden');
    el.podiumStatusHint.classList.remove('hidden');
    el.resultDetailsWrap.classList.add('ceremony-wait');
    el.podiumStage.innerHTML = '';

    const order = [
      { idx: 1, cls: 'p2', medal: '🥈', label: '第 2 名' },
      { idx: 0, cls: 'p1', medal: '🥇', label: '第 1 名' },
      { idx: 2, cls: 'p3', medal: '🥉', label: '第 3 名' }
    ];
    const colMap = {};
    order.forEach((slot) => {
      const p = sortedPlayers[slot.idx];
      if (!p) return;
      const col = document.createElement('div');
      col.className = `podium-col ${slot.cls}`;
      col.innerHTML = `
        <div class="podium-rank-label">${slot.label}</div>
        <div class="podium-name">${p.name}</div>
        <div class="podium-pts">${p.score} 分</div>
        <div class="podium-block">${slot.medal}</div>
      `;
      el.podiumStage.appendChild(col);
      colMap[slot.idx] = { col, p, label: slot.label, medal: slot.medal };
    });

    // 依序從 3 -> 2 -> 1 揭曉
    const revealSequence = [2, 1, 0].filter((i) => Boolean(colMap[i]));
    el.podiumStatusHint.textContent = '🥁 頒獎典禮開始！準備揭曉前三名...';

    revealSequence.forEach((rankIdx, stepIdx) => {
      const delayMs = 500 + stepIdx * 1500;
      setTimeout(() => {
        if (!el.screens.result.classList.contains('active')) return;
        const entry = colMap[rankIdx];
        entry.col.classList.add('revealed');
        el.podiumStatusHint.textContent = rankIdx === 0
          ? `${entry.medal} ${entry.label}：【${entry.p.name}】（總冠軍！）`
          : `${entry.medal} ${entry.label}：【${entry.p.name}】`;

        if (rankIdx === 0) {
          sfx.fanfare();
          el.resultDetailsWrap.classList.remove('ceremony-wait');
        } else {
          playTone(rankIdx === 2 ? 523.25 : 659.25, 0.22, 'triangle', 0.16);
        }
      }, delayMs);
    });
  } else {
    el.podiumStage.classList.add('hidden');
    el.podiumStatusHint.classList.add('hidden');
    el.resultDetailsWrap.classList.remove('ceremony-wait');
    sfx.fanfare();
  }

  const shareText = `我在《月子生活迷思大破解：飲食進補篇》獲得 ${topPlayer.score} 分（百分制 ${percent} 分），榮獲「${rank.emoji} ${rank.title}」！你也來挑戰看看吧！`;
  const shareUrl = window.location.href;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(`${shareText} ${shareUrl}`).then(() => {
      el.copyToast.classList.remove('hidden');
      setTimeout(() => el.copyToast.classList.add('hidden'), 4000);
    }).catch(() => {});
  }

  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
  window.open(fbUrl, '_blank', 'noopener,noreferrer,width=620,height=520');
});

// 初始設定
updateSoundButtonUI();
