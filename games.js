(() => {
  "use strict";

  /* ============================================================================
   * 1. GAME CATALOG & ROUTING (?game=<id>)
   * ========================================================================== */
  const GAMES = [
    {
      id: "contra-commando",
      name: "Contra Commando",
      short: "CONTRA",
      icon: "🔫",
      genre: "RUN & GUN SHOOTER",
      desc: "8-way run & gun! Grab [S] Spread Gun & [R] Rapid Fire, then destroy the Base Boss.",
      labels: ["JUMP", "FIRE", "AIM↑"],
      bgmTempo: 145,
      color: "#ef4444"
    },
    {
      id: "metal-slug-squad",
      name: "Metal Slug Squad",
      short: "SLUG",
      icon: "🚜",
      genre: "VEHICLE RUN & GUN",
      desc: "Blast rebels, grab [H] Heavy MG / [R] Rockets, and hop in the Mini Slug Tank [C]!",
      labels: ["JUMP", "FIRE", "TANK"],
      bgmTempo: 138,
      color: "#f59e0b"
    },
    {
      id: "adventure-island-runner",
      name: "Adventure Island Runner",
      short: "ISLAND",
      icon: "🪓",
      genre: "JUNGLE RUNNER",
      desc: "Throw axes [B], ride the Skateboard, eat fruit to keep your energy bar full to the Totem!",
      labels: ["JUMP", "AXE", "DASH"],
      bgmTempo: 152,
      color: "#10b981"
    },
    {
      id: "double-dragon-quest",
      name: "Double Dragon Street Quest",
      short: "DRAGON",
      icon: "🥊",
      genre: "STREET BEAT-'EM-UP",
      desc: "Move across the street lane, chain Punch combos [B], Jump Kick [A+B], and defeat the Boss!",
      labels: ["JUMP", "PUNCH", "SPIN"],
      bgmTempo: 132,
      color: "#ec4899"
    },
    {
      id: "alien-planet-blaster",
      name: "Alien Planet Blaster",
      short: "ALIEN",
      icon: "🚀",
      genre: "JETPACK SCI-FI",
      desc: "Hold [A] for Jetpack thrust, upgrade [L] Laser & [T] Triple Plasma, slay the Alien Queen!",
      labels: ["JET", "FIRE", "PULSE"],
      bgmTempo: 142,
      color: "#8b5cf6"
    },
    {
      id: "super-jumper",
      name: "Super Jumper",
      short: "JUMPER",
      icon: "🍄",
      genre: "COIN PLATFORMER",
      desc: "Hit [?] coin blocks, grab Mushrooms, stomp enemies, and reach the Stage Flagpole!",
      labels: ["JUMP", "DASH", "STOMP"],
      bgmTempo: 150,
      color: "#3b82f6"
    },
    {
      id: "sky-striker-1945",
      name: "Sky Striker 1945",
      short: "1945",
      icon: "✈️",
      genre: "VERTICAL JET SHOOTER",
      desc: "Dodge bullets, collect [P] Weapon Upgrades, drop Mega Bombs [C], sink the Battleship!",
      labels: ["BOOST", "FIRE", "BOMB"],
      bgmTempo: 160,
      color: "#06b6d4"
    },
    {
      id: "kung-fu-master",
      name: "Kung-Fu Master",
      short: "KUNGFU",
      icon: "🥋",
      genre: "MARTIAL ARTS FIGHTER",
      desc: "Fight waves from left & right! Punch [B], Crouch Kick [↓+B], Flying Kick [A+B], Spin [C]!",
      labels: ["JUMP", "PUNCH", "KICK"],
      bgmTempo: 148,
      color: "#f97316"
    },
    {
      id: "retro-brick-smash",
      name: "Retro Brick Smash",
      short: "BRICKS",
      icon: "🧱",
      genre: "ARKANOID BREAKER",
      desc: "Bounce the energy ball, catch [M] Multi-Ball, [L] Laser & [W] Wide Paddle. Clear all bricks!",
      labels: ["LAUNCH", "LASER", "FAST"],
      bgmTempo: 136,
      color: "#14b8a6"
    },
    {
      id: "retro-block-stack",
      name: "Retro Block Stack",
      short: "STACK",
      icon: "🟦",
      genre: "TETROMINO PUZZLE",
      desc: "Move with D-Pad, Rotate [A], Hard Drop [B/C]. Clear the target lines to win +10 Coins!",
      labels: ["ROT", "DROP", "HOLD"],
      bgmTempo: 128,
      color: "#6366f1"
    }
  ];

  const GAME_MAP = Object.fromEntries(GAMES.map((g) => [g.id, g]));

  /* ============================================================================
   * 2. TAPZONE FIREBASE RTDB, REFERRAL (+250), ADSGRAM (64076) & TELEGRAM
   * ========================================================================== */
  const FIREBASE_DB_URL = "https://tapzone-arcade-default-rtdb.asia-southeast1.firebasedatabase.app";
  const FIREBASE_APP_CDN = "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js";
  const FIREBASE_DB_CDN = "https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js";
  const ECON_APP_NAME = "tapzone-economy";
  const ADSGRAM_BLOCK_ID = "64076";
  const tg = window.Telegram && window.Telegram.WebApp;

  try {
    tg?.ready?.();
    tg?.expand?.();
    tg?.setHeaderColor?.("#060914");
    tg?.setBackgroundColor?.("#060914");
  } catch (_) {}

  function resolvePlayerUid() {
    const tgUser = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
    if (tgUser && tgUser.id) {
      const id = String(tgUser.id);
      try {
        localStorage.setItem("tz_verified_uid", id);
      } catch (_) {}
      return id;
    }
    try {
      const qUid = new URLSearchParams(window.location.search).get("uid");
      if (qUid && qUid.trim() && qUid.trim() !== "guest_browser") {
        try { localStorage.setItem("tz_uid", qUid.trim()); } catch (_) {}
        return qUid.trim();
      }
      const cached = localStorage.getItem("tz_verified_uid") || localStorage.getItem("tz_uid");
      if (cached && cached.trim() && cached.trim() !== "guest_browser") return cached.trim();
      const generated = "web_" + Math.random().toString(36).slice(2, 10);
      localStorage.setItem("tz_uid", generated);
      return generated;
    } catch (_) {}
    return "web_" + Math.random().toString(36).slice(2, 10);
  }

  const playerUid = resolvePlayerUid();
  let dbPromise = null;
  const WINNERS_RTDB_URL = "https://tapzone-arcade-default-rtdb.asia-southeast1.firebasedatabase.app/winners.json";
  const _reportedWinKeys = new Set();
  function getPlayerDisplayName() {
    try {
      const q = new URLSearchParams(window.location.search).get("uname");
      if (q && q.trim()) {
        const clean = q.trim().slice(0, 24);
        try { localStorage.setItem("tz_verified_name", clean); } catch (_) {}
        return clean;
      }
    } catch (_) {}
    try {
      const tgFirst = tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.first_name;
      if (tgFirst && String(tgFirst).trim()) return String(tgFirst).trim().slice(0, 24);
    } catch (_) {}
    try {
      const lsName = localStorage.getItem("tz_verified_name");
      if (lsName && lsName.trim() && lsName.trim() !== "Explorer") return lsName.trim().slice(0, 24);
    } catch (_) {}
    return "Player";
  }
  function reportLiveWinner(gameTitle, rewardText, eventKey) {
    try {
      if (!rewardText) return;
      if (eventKey) {
        if (_reportedWinKeys.has(eventKey)) return;
        _reportedWinKeys.add(eventKey);
      }
      fetch(WINNERS_RTDB_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: getPlayerDisplayName(),
          game: gameTitle,
          reward: String(rewardText).trim(),
          uid: playerUid,
          ts: Date.now(),
        }),
        keepalive: true,
      }).catch(() => {});
    } catch (_) {}
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = Array.from(document.scripts).find((s) => s.src === src);
      if (existing) {
        if (existing.dataset.loaded === "1") return resolve();
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error("Load error")), { once: true });
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => {
        s.dataset.loaded = "1";
        resolve();
      };
      s.onerror = () => reject(new Error("Load error"));
      document.head.appendChild(s);
    });
  }

  function getEconomyDb() {
    if (dbPromise) return dbPromise;
    dbPromise = (async () => {
      if (!window.firebase || !window.firebase.initializeApp) {
        await loadScript(FIREBASE_APP_CDN);
      }
      if (!window.firebase || !window.firebase.database) {
        await loadScript(FIREBASE_DB_CDN);
      }
      const fb = window.firebase;
      if (!fb || !fb.database) throw new Error("Firebase unavailable");
      let app = fb.apps.find((a) => a.name === ECON_APP_NAME);
      if (!app) {
        app = fb.initializeApp({ databaseURL: FIREBASE_DB_URL }, ECON_APP_NAME);
      }
      return app.database();
    })();
    return dbPromise;
  }

  let isFirebaseCoinsLoaded = false;
  let serverCoins = 0;

  function writeLastCoinSource(targetUid, delta, before, after) {
    try {
      if (!targetUid) return;
      fetch(`${FIREBASE_DB_URL}/users/${encodeURIComponent(targetUid)}/lastCoinSource.json`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo: "retro-arcade-pack", delta, before, after, ts: Date.now() }),
        keepalive: true,
      }).catch(() => {});
    } catch (_) {}
  }

  async function syncCoinsListener() {
    try {
      const db = await getEconomyDb();
      const coinsRef = db.ref(`users/${playerUid}/coins`);
      coinsRef.on("value", (snap) => {
        const val = snap.val();
        serverCoins = typeof val === "number" ? Math.max(0, Math.floor(val)) : 0;
        appState.coins = serverCoins;
        isFirebaseCoinsLoaded = true;
        updateHudDom();
      });
    } catch (_) {}
  }

  async function recordMatchAndReward(won) {
    try {
      const db = await getEconomyDb();
      const userRef = db.ref(`users/${playerUid}`);

      if (won && isFirebaseCoinsLoaded) {
        const earnedDelta = 10;
        if (earnedDelta > 0 && earnedDelta <= 600) {
          const cSnap = await userRef.child("coins").once("value");
          const latestServerCoins = typeof cSnap.val() === "number" ? Math.max(0, Math.floor(cSnap.val())) : serverCoins;
          const nextCoins = latestServerCoins + earnedDelta;
          await userRef.child("coins").set(nextCoins);
          serverCoins = nextCoins;
          appState.coins = nextCoins;
          updateHudDom();
          writeLastCoinSource(playerUid, earnedDelta, latestServerCoins, nextCoins);
          reportLiveWinner("Retro Arcade Pack", "+10 🪙", `retro_win_${Date.now()}`);
        }
      }

      const matchRes = await userRef.child("matchesPlayed").transaction((m) => (typeof m === "number" ? m : 0) + 1);
      const newMatches = matchRes && matchRes.snapshot ? Number(matchRes.snapshot.val() || 0) : 0;

      // +250 Referral check (matches >= 2, referredBy present, not already rewarded)
      if (playerUid !== "guest_browser" && newMatches >= 2) {
        const snap = await userRef.once("value");
        const data = snap.val() || {};
        const referredBy = typeof data.referredBy === "string" ? data.referredBy.trim() : "";
        if (referredBy && referredBy !== playerUid && data.referralRewarded !== true) {
          const tx = await userRef.child("referralRewarded").transaction((flag) => {
            if (flag === true) return;
            return true;
          });
          if (tx && tx.committed) {
            db.ref(`users/${referredBy}/coins`).transaction((c) => (typeof c === "number" ? c : 0) + 250).then((refTx) => {
              if (refTx && refTx.committed) {
                const afterRef = Math.max(0, Math.floor(Number(refTx.snapshot.val() || 0)));
                writeLastCoinSource(referredBy, 250, Math.max(0, afterRef - 250), afterRef);
              }
            }).catch(() => {});
            db.ref(`users/${referredBy}/referralsCount`).transaction((n) => (typeof n === "number" ? n : 0) + 1).catch(() => {});
            db.ref(`users/${referredBy}/creditedReferrals`).transaction((n) => (typeof n === "number" ? n : 0) + 1).catch(() => {});
            showToast("🎉 Referral Bonus +250 🪙 unlocked!");
          }
        }
      }
    } catch (_) {}
  }

  function getAdsgramBlockId() {
    if (window.__tzAdsgram && typeof window.__tzAdsgram.getBlockId === "function") {
      return window.__tzAdsgram.getBlockId(ADSGRAM_BLOCK_ID);
    }
    try {
      const qBlock = new URLSearchParams(window.location.search).get("blockId");
      if (qBlock && /^\d+$/.test(qBlock.trim())) return String(qBlock.trim());
    } catch (_) {}
    return String(ADSGRAM_BLOCK_ID);
  }

  async function showRewardedAd(onReward, onError) {
    if (window.__tzAdsgram) window.__tzAdsgram.hydrateHash();
    if (window.__tzAdsgram && !window.__tzAdsgram.isInsideTelegram()) {
      showToast("Open inside Telegram to watch rewarded ads.");
      if (typeof onError === "function") onError(new Error("outside_telegram"));
      return false;
    }
    const sdk = window.__tzAdsgram
      ? await window.__tzAdsgram.waitForSdk(3000)
      : (window.Adsgram && typeof window.Adsgram.init === "function" ? window.Adsgram : null);
    if (!sdk) {
      showToast("Ad SDK still loading. Try again.");
      if (typeof onError === "function") onError(new Error("adsgram_unavailable"));
      return false;
    }
    const blockId = getAdsgramBlockId();
    try {
      const controller = sdk.init({ blockId: blockId });
      if (!controller || typeof controller.show !== "function") {
        throw new Error("adsgram_controller_invalid");
      }
      const result = await controller.show();
      if (result && result.done === false) {
        if (typeof onError === "function") onError(new Error("ad_skipped"));
        return false;
      }
      if (typeof onReward === "function") onReward(result);
      return true;
    } catch (err) {
      console.error("[AdsGram Error]", blockId, err);
      const msg = (err && (err.description || err.message)) || "Ad not filled right now, try again.";
      showToast(msg);
      if (typeof onError === "function") onError(err);
      return false;
    }
  }

  // Transition-only AdsGram hook (zero mid-gameplay ads)
  function showTransitionAd(onComplete) {
    if (appState.adBusy) return;
    appState.adBusy = true;

    let finished = false;
    let timer = null;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      if (timer) clearTimeout(timer);
      appState.adBusy = false;
      onComplete();
    };

    if (window.__tzAdsgram) window.__tzAdsgram.hydrateHash();
      if ((window.__tzAdsgram && !window.__tzAdsgram.isInsideTelegram()) || !window.Adsgram || typeof window.Adsgram.init !== "function") {
      finishOnce();
      return;
    }

    timer = window.setTimeout(finishOnce, 4500);
    try {
      const adController = window.Adsgram.init({ blockId: getAdsgramBlockId() });
      if (adController && typeof adController.show === "function") {
        adController.show().then(finishOnce).catch(finishOnce);
      } else {
        finishOnce();
      }
    } catch (_) {
      finishOnce();
    }
  }

  function haptic(type, style) {
    try {
      if (type === "impact") tg?.HapticFeedback?.impactOccurred?.(style || "light");
      else if (type === "notify") tg?.HapticFeedback?.notificationOccurred?.(style || "success");
    } catch (_) {}
  }

  /* ============================================================================
   * 3. 8-BIT WEB AUDIO SYNTHESIZER (SFX + CHIPTUNE BGM)
   * ========================================================================== */
  class RetroAudio {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.tempo = 140;
      try {
        this.muted = localStorage.getItem("tz_retro_muted") === "1";
      } catch (_) {}
    }

    ensure() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      try {
        localStorage.setItem("tz_retro_muted", this.muted ? "1" : "0");
      } catch (_) {}
      if (this.muted) {
        this.stopBgm();
      } else if (appState.running && !appState.paused) {
        this.startBgm(this.tempo);
      }
      return this.muted;
    }

    tone(freq, dur, type = "square", vol = 0.08, slideTo = null) {
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + dur);
      }
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    }

    noise(dur = 0.14, vol = 0.09) {
      const ctx = this.ensure();
      if (!ctx) return;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1100;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start();
    }

    sfx(name) {
      if (this.muted) return;
      switch (name) {
        case "shoot":
          this.tone(760, 0.07, "square", 0.06, 220);
          break;
        case "spread":
          this.tone(920, 0.09, "sawtooth", 0.06, 260);
          break;
        case "jump":
          this.tone(240, 0.14, "square", 0.07, 560);
          break;
        case "coin":
          this.tone(988, 0.06, "square", 0.07);
          setTimeout(() => this.tone(1319, 0.14, "square", 0.07), 55);
          break;
        case "powerup":
          [440, 554, 659, 880].forEach((f, i) => setTimeout(() => this.tone(f, 0.07, "square", 0.06), i * 45));
          break;
        case "hit":
          this.tone(180, 0.09, "sawtooth", 0.08, 70);
          break;
        case "explosion":
          this.noise(0.22, 0.12);
          this.tone(120, 0.2, "triangle", 0.08, 40);
          break;
        case "punch":
          this.noise(0.07, 0.08);
          this.tone(220, 0.06, "square", 0.06, 90);
          break;
        case "brick":
          this.tone(520, 0.06, "square", 0.06, 680);
          break;
        case "line":
          [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.08, "triangle", 0.08), i * 40));
          break;
        case "win":
          [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => this.tone(f, 0.13, "square", 0.07), i * 80));
          break;
        case "gameover":
          [392, 349, 311, 261].forEach((f, i) => setTimeout(() => this.tone(f, 0.18, "sawtooth", 0.07), i * 130));
          break;
      }
    }

    startBgm(tempo = 140) {
      this.tempo = tempo;
      this.stopBgm();
      if (this.muted) return;
      const stepMs = Math.round((60 / tempo / 2) * 1000);
      const bassPattern = [110, 110, 130.8, 146.8, 110, 110, 164.8, 146.8];
      const leadPattern = [440, 0, 523.2, 587.3, 659.2, 0, 587.3, 523.2];
      this.bgmTimer = window.setInterval(() => {
        if (this.muted || !appState.running || appState.paused) return;
        const i = this.bgmStep % bassPattern.length;
        this.tone(bassPattern[i], 0.09, "triangle", 0.032);
        const lead = leadPattern[i];
        if (lead > 0 && this.bgmStep % 2 === 0) {
          this.tone(lead, 0.08, "square", 0.02);
        }
        this.bgmStep++;
      }, stepMs);
    }

    stopBgm() {
      if (this.bgmTimer) {
        clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  const audio = new RetroAudio();

  /* ============================================================================
   * 4. DOM & INPUT ENGINE (MULTI-TOUCH D-PAD + A/B/C + KEYBOARD)
   * ========================================================================== */
  let W = 480;
  const H = 360;
  const canvas = document.getElementById("gameCanvas");
  const crtBezel = document.getElementById("crtBezel");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  function resizeArenaCanvas() {
    if (!crtBezel) return;
    const rect = crtBezel.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const nextW = Math.max(320, Math.min(720, Math.round(H * (rect.width / rect.height))));
    if (nextW !== W || canvas.width !== nextW || canvas.height !== H) {
      W = nextW;
      canvas.width = W;
      canvas.height = H;
      ctx.imageSmoothingEnabled = false;
    }
  }
  resizeArenaCanvas();
  if (typeof ResizeObserver === "function" && crtBezel) {
    new ResizeObserver(resizeArenaCanvas).observe(crtBezel);
  }
  window.addEventListener("resize", resizeArenaCanvas);

  const dom = {
    hudGameShort: document.getElementById("hudGameShort"),
    hudScore: document.getElementById("hudScore"),
    hudStage: document.getElementById("hudStage"),
    hudTimer: document.getElementById("hudTimer"),
    hudCoins: document.getElementById("hudCoins"),
    hudLivesBar: document.getElementById("hudLivesBar"),
    hudWeaponBar: document.getElementById("hudWeaponBar"),
    hudBanner: document.getElementById("hudBanner"),
    btnOpenHub: document.getElementById("btnOpenHub"),
    btnPauseGame: document.getElementById("btnPauseGame"),
    btnMute: document.getElementById("btnMute"),
    dpadZone: document.getElementById("dpadZone"),
    btnActA: document.getElementById("btnActA"),
    btnActB: document.getElementById("btnActB"),
    btnActC: document.getElementById("btnActC"),
    lblActA: document.getElementById("lblActA"),
    lblActB: document.getElementById("lblActB"),
    lblActC: document.getElementById("lblActC"),
    hubModal: document.getElementById("hubModal"),
    hubGrid: document.getElementById("hubGrid"),
    btnCloseHub: document.getElementById("btnCloseHub"),
    startModal: document.getElementById("startModal"),
    startGenre: document.getElementById("startGenre"),
    startTitle: document.getElementById("startTitle"),
    startDesc: document.getElementById("startDesc"),
    startBest: document.getElementById("startBest"),
    btnStartPlay: document.getElementById("btnStartPlay"),
    btnStartSwitch: document.getElementById("btnStartSwitch"),
    winModal: document.getElementById("winModal"),
    winTitle: document.getElementById("winTitle"),
    winScore: document.getElementById("winScore"),
    winTime: document.getElementById("winTime"),
    btnNextStage: document.getElementById("btnNextStage"),
    btnWinHub: document.getElementById("btnWinHub"),
    gameOverModal: document.getElementById("gameOverModal"),
    goScore: document.getElementById("goScore"),
    goBest: document.getElementById("goBest"),
    btnPlayAgain: document.getElementById("btnPlayAgain"),
    btnGoHub: document.getElementById("btnGoHub"),
    toast: document.getElementById("toast")
  };

  const input = {
    up: false,
    down: false,
    left: false,
    right: false,
    a: false,
    b: false,
    c: false,
    prev: { up: false, down: false, left: false, right: false, a: false, b: false, c: false },
    just(k) {
      return this[k] && !this.prev[k];
    },
    snapshotPrev() {
      this.prev.up = this.up;
      this.prev.down = this.down;
      this.prev.left = this.left;
      this.prev.right = this.right;
      this.prev.a = this.a;
      this.prev.b = this.b;
      this.prev.c = this.c;
    },
    anyActive() {
      return this.up || this.down || this.left || this.right || this.a || this.b || this.c;
    },
    resetAll() {
      this.up = this.down = this.left = this.right = this.a = this.b = this.c = false;
      this.snapshotPrev();
      syncDpadVisuals();
      [dom.btnActA, dom.btnActB, dom.btnActC].forEach((el) => el?.classList.remove("pressed"));
    }
  };

  const touchDpad = { up: false, down: false, left: false, right: false };
  const keyState = new Set();

  function recomputeDirs() {
    input.up = touchDpad.up || keyState.has("ArrowUp") || keyState.has("KeyW");
    input.down = touchDpad.down || keyState.has("ArrowDown") || keyState.has("KeyS");
    input.left = touchDpad.left || keyState.has("ArrowLeft") || keyState.has("KeyA");
    input.right = touchDpad.right || keyState.has("ArrowRight") || keyState.has("KeyD");
    syncDpadVisuals();
  }

  function syncDpadVisuals() {
    dom.dpadZone.querySelector('[data-dir="up"]')?.classList.toggle("active", input.up);
    dom.dpadZone.querySelector('[data-dir="down"]')?.classList.toggle("active", input.down);
    dom.dpadZone.querySelector('[data-dir="left"]')?.classList.toggle("active", input.left);
    dom.dpadZone.querySelector('[data-dir="right"]')?.classList.toggle("active", input.right);
  }

  let dpadPointerId = null;
  function updateDpadFromPointer(e) {
    const rect = dom.dpadZone.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const dead = 12;
    touchDpad.left = dx < -dead;
    touchDpad.right = dx > dead;
    touchDpad.up = dy < -dead;
    touchDpad.down = dy > dead;
    recomputeDirs();
    markFirstMove();
  }

  dom.dpadZone.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    audio.ensure();
    dpadPointerId = e.pointerId;
    try {
      dom.dpadZone.setPointerCapture(e.pointerId);
    } catch (_) {}
    updateDpadFromPointer(e);
  });

  dom.dpadZone.addEventListener("pointermove", (e) => {
    if (e.pointerId !== dpadPointerId) return;
    e.preventDefault();
    updateDpadFromPointer(e);
  });

  function releaseDpad(e) {
    if (e.pointerId !== dpadPointerId) return;
    dpadPointerId = null;
    touchDpad.up = touchDpad.down = touchDpad.left = touchDpad.right = false;
    recomputeDirs();
  }
  dom.dpadZone.addEventListener("pointerup", releaseDpad);
  dom.dpadZone.addEventListener("pointercancel", releaseDpad);

  function bindActionBtn(el, key) {
    const pointers = new Set();
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      audio.ensure();
      pointers.add(e.pointerId);
      try {
        el.setPointerCapture(e.pointerId);
      } catch (_) {}
      input[key] = true;
      el.classList.add("pressed");
      markFirstMove();
    });
    const rel = (e) => {
      pointers.delete(e.pointerId);
      if (pointers.size === 0) {
        input[key] = false;
        el.classList.remove("pressed");
      }
    };
    el.addEventListener("pointerup", rel);
    el.addEventListener("pointercancel", rel);
  }
  bindActionBtn(dom.btnActA, "a");
  bindActionBtn(dom.btnActB, "b");
  bindActionBtn(dom.btnActC, "c");

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
    audio.ensure();
    keyState.add(e.code);
    recomputeDirs();
    if (e.code === "Space" || e.code === "KeyZ" || e.code === "KeyK") {
      input.a = true;
      dom.btnActA.classList.add("pressed");
    }
    if (e.code === "KeyX" || e.code === "KeyJ" || e.code === "Enter") {
      input.b = true;
      dom.btnActB.classList.add("pressed");
    }
    if (e.code === "KeyC" || e.code === "KeyL" || e.code === "ShiftLeft") {
      input.c = true;
      dom.btnActC.classList.add("pressed");
    }
    if (appState.running && !appState.paused) markFirstMove();
  });

  window.addEventListener("keyup", (e) => {
    keyState.delete(e.code);
    recomputeDirs();
    if (e.code === "Space" || e.code === "KeyZ" || e.code === "KeyK") {
      input.a = false;
      dom.btnActA.classList.remove("pressed");
    }
    if (e.code === "KeyX" || e.code === "KeyJ" || e.code === "Enter") {
      input.b = false;
      dom.btnActB.classList.remove("pressed");
    }
    if (e.code === "KeyC" || e.code === "KeyL" || e.code === "ShiftLeft") {
      input.c = false;
      dom.btnActC.classList.remove("pressed");
    }
  });

  /* ============================================================================
   * 5. GLOBAL ENGINE STATE, HUD, MODALS & PAUSE HOOKS
   * ========================================================================== */
  const appState = {
    gameId: null,
    stage: 1,
    score: 0,
    coins: 0,
    lives: 3,
    weaponLabel: "STD",
    elapsedSec: 0,
    hasMadeFirstMove: false,
    running: false,
    paused: false,
    stageCleared: false,
    gameOver: false,
    adBusy: false,
    engine: null,
    bannerTimer: 0
  };

  function getBestScore(id) {
    try {
      return Number(localStorage.getItem(`tz_retro_best_${id}`) || 0);
    } catch (_) {
      return 0;
    }
  }

  function saveBestScore(id, val) {
    const prev = getBestScore(id);
    if (val > prev) {
      try {
        localStorage.setItem(`tz_retro_best_${id}`, String(val));
      } catch (_) {}
      return val;
    }
    return prev;
  }

  function markFirstMove() {
    if (appState.running && !appState.paused && !appState.hasMadeFirstMove) {
      appState.hasMadeFirstMove = true;
    }
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function updateHudDom() {
    const meta = GAME_MAP[appState.gameId];
    dom.hudGameShort.textContent = meta ? meta.short : "ARCADE";
    dom.hudScore.textContent = appState.score;
    dom.hudStage.textContent = appState.stage;
    dom.hudTimer.textContent = formatTime(appState.elapsedSec);
    dom.hudCoins.textContent = appState.coins;
    dom.hudLivesBar.textContent = "❤️".repeat(Math.max(0, Math.min(5, appState.lives))) || "💀";
    dom.hudWeaponBar.textContent = appState.weaponLabel;
  }

  function showBanner(text, sec = 2.0) {
    dom.hudBanner.textContent = text;
    dom.hudBanner.classList.remove("hidden");
    appState.bannerTimer = sec;
  }

  let toastTimer = null;
  function showToast(msg) {
    dom.toast.textContent = msg;
    dom.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.add("hidden"), 2600);
  }

  function hideAllModals() {
    dom.hubModal.classList.add("hidden");
    dom.startModal.classList.add("hidden");
    dom.winModal.classList.add("hidden");
    dom.gameOverModal.classList.add("hidden");
  }

  function renderHub() {
    dom.hubGrid.innerHTML = "";
    for (const g of GAMES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hub-item" + (g.id === appState.gameId ? " active" : "");
      btn.innerHTML = `
        <span class="hub-ico" style="border:1px solid ${g.color}55">${g.icon}</span>
        <span class="hub-meta">
          <span class="hub-name">${g.name}</span>
          <span class="hub-tag">${g.genre}</span>
        </span>
      `;
      btn.addEventListener("click", () => {
        haptic("impact", "light");
        selectCartridge(g.id, true);
      });
      dom.hubGrid.appendChild(btn);
    }
    dom.btnCloseHub.classList.toggle("hidden", !appState.gameId);
  }

  function openHub() {
    appState.paused = true;
    audio.stopBgm();
    renderHub();
    hideAllModals();
    dom.hubModal.classList.remove("hidden");
  }

  function selectCartridge(id, autoStart = false) {
    const meta = GAME_MAP[id];
    if (!meta) return;
    appState.gameId = id;
    appState.stage = 1;
    appState.score = 0;

    try {
      const url = new URL(window.location.href);
      url.searchParams.set("game", id);
      window.history.replaceState({}, "", url.toString());
    } catch (_) {}

    dom.lblActA.textContent = meta.labels[0];
    dom.lblActB.textContent = meta.labels[1];
    dom.lblActC.textContent = meta.labels[2];

    if (autoStart) {
      startStage(1);
    } else {
      hideAllModals();
      dom.startGenre.textContent = meta.genre;
      dom.startTitle.textContent = meta.name.toUpperCase();
      dom.startDesc.textContent = meta.desc;
      dom.startBest.textContent = getBestScore(id);
      dom.startModal.classList.remove("hidden");
      updateHudDom();
    }
  }

  function startStage(stageNum) {
    const meta = GAME_MAP[appState.gameId];
    if (!meta) return;
    hideAllModals();
    input.resetAll();

    appState.stage = stageNum;
    appState.elapsedSec = 0;
    appState.hasMadeFirstMove = false;
    appState.running = true;
    appState.paused = false;
    appState.stageCleared = false;
    appState.gameOver = false;
    appState.lives = 3;
    appState.weaponLabel = "STD";

    appState.engine = createGameEngine(appState.gameId, stageNum);
    updateHudDom();
    showBanner(`${meta.short} • STAGE ${stageNum}`, 1.8);
    audio.startBgm(meta.bgmTempo);
  }

  function triggerStageClear() {
    if (appState.stageCleared || appState.gameOver) return;
    appState.stageCleared = true;
    appState.running = false;
    audio.stopBgm();
    audio.sfx("win");
    haptic("notify", "success");

    saveBestScore(appState.gameId, appState.score);
    recordMatchAndReward(true);

    dom.winTitle.textContent = `STAGE ${appState.stage} CLEARED!`;
    dom.winScore.textContent = appState.score;
    dom.winTime.textContent = formatTime(appState.elapsedSec);
    dom.winModal.classList.remove("hidden");
  }

  function triggerGameOver() {
    if (appState.gameOver || appState.stageCleared) return;
    appState.gameOver = true;
    appState.running = false;
    audio.stopBgm();
    audio.sfx("gameover");
    haptic("notify", "error");

    const best = saveBestScore(appState.gameId, appState.score);
    if (appState.hasMadeFirstMove) {
      recordMatchAndReward(false);
    }

    dom.goScore.textContent = appState.score;
    dom.goBest.textContent = best;
    dom.gameOverModal.classList.remove("hidden");
  }

  // TapZoneNavPause integration
  window.TapZonePauseHooks = {
    isActive() {
      return appState.running && !appState.stageCleared && !appState.gameOver;
    },
    onPause() {
      appState.paused = true;
      audio.stopBgm();
      input.resetAll();
    },
    onResume() {
      if (appState.running && !appState.stageCleared && !appState.gameOver) {
        appState.paused = false;
        const meta = GAME_MAP[appState.gameId];
        if (meta) audio.startBgm(meta.bgmTempo);
      }
    },
    onRestart() {
      appState.score = 0;
      startStage(1);
    },
    onUnlock() {
      input.resetAll();
    }
  };

  /* ============================================================================
   * 6. SHARED ARCADE HELPERS (PARTICLES, FLOATING TEXT, COLLISION)
   * ========================================================================== */
  function aabb(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function draw16BitHud(boss = null, bossLabel = "BOSS") {
    // 16-bit hearts (top-left)
    const hearts = Math.max(0, Math.min(5, appState.lives));
    for (let i = 0; i < hearts; i++) {
      window.RetroSprites?.draw(ctx, "heart", 10 + i * 18, 10, false, 0, 14, 12);
    }
    // Active weapon badge (top-right)
    const wpn = appState.weaponLabel || "STD";
    ctx.fillStyle = "rgba(6, 9, 20, 0.82)";
    ctx.fillRect(W - 86, 8, 78, 18);
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 1;
    ctx.strokeRect(W - 86, 8, 78, 18);
    ctx.fillStyle = "#00f0ff";
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText(wpn, W - 47, 20);

    // Boss health bar (top-center)
    if (boss && boss.active) {
      const bw = Math.min(180, W - 180);
      const bx = Math.round((W - bw) / 2);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(bx, 10, bw, 12);
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, 10, bw, 12);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(bx + 2, 12, Math.max(0, (bw - 4) * (boss.hp / boss.maxHp)), 8);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 8px monospace";
      ctx.fillText(bossLabel, W / 2, 19);
    }
  }

  function makeFxSystem() {
    const particles = [];
    const texts = [];
    const explosions = [];
    const muzzles = [];
    return {
      burst(x, y, color, count = 10, speed = 130) {
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = (0.3 + Math.random() * 0.7) * speed;
          particles.push({
            x,
            y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0.25 + Math.random() * 0.35,
            maxLife: 0.6,
            color,
            size: 2 + Math.random() * 3
          });
        }
      },
      explode(x, y, size = 28) {
        explosions.push({ x, y, life: 0, maxLife: 0.36, size });
        this.burst(x, y, "#fbbf24", 8, 140);
      },
      muzzle(x, y, flipX = false) {
        muzzles.push({ x, y, flipX, life: 0.08 });
      },
      smoke(x, y, color = "#94a3b8") {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 24,
          vy: -18 - Math.random() * 20,
          life: 0.32,
          maxLife: 0.32,
          color,
          size: 3 + Math.random() * 2
        });
      },
      popText(x, y, text, color = "#fbbf24") {
        texts.push({ x, y, text, color, life: 0.85 });
      },
      update(dt) {
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          if (p.life <= 0) particles.splice(i, 1);
        }
        for (let i = explosions.length - 1; i >= 0; i--) {
          explosions[i].life += dt;
          if (explosions[i].life >= explosions[i].maxLife) explosions.splice(i, 1);
        }
        for (let i = muzzles.length - 1; i >= 0; i--) {
          muzzles[i].life -= dt;
          if (muzzles[i].life <= 0) muzzles.splice(i, 1);
        }
        for (let i = texts.length - 1; i >= 0; i--) {
          const t = texts[i];
          t.y -= 28 * dt;
          t.life -= dt;
          if (t.life <= 0) texts.splice(i, 1);
        }
      },
      draw(camX = 0) {
        for (const p of particles) {
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x - camX), Math.round(p.y), p.size, p.size);
        }
        ctx.globalAlpha = 1;
        for (const ex of explosions) {
          const frameIdx = Math.min(3, Math.floor((ex.life / ex.maxLife) * 4));
          window.RetroSprites?.draw(ctx, "explosion", ex.x - camX - ex.size / 2, ex.y - ex.size / 2, false, frameIdx, ex.size, ex.size);
        }
        for (const m of muzzles) {
          window.RetroSprites?.draw(ctx, "muzzle", m.x - camX - 5, m.y - 5, m.flipX, 0, 12, 10);
        }
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "center";
        for (const t of texts) {
          ctx.globalAlpha = Math.min(1, t.life * 1.6);
          ctx.fillStyle = t.color;
          ctx.fillText(t.text, Math.round(t.x - camX), Math.round(t.y));
        }
        ctx.globalAlpha = 1;
      }
    };
  }

  /* ============================================================================
   * 7. THE 10 RETRO ARCADE GAME ENGINES
   * ========================================================================== */
  function createGameEngine(id, stage) {
    switch (id) {
      case "contra-commando":
        return makeContraGame(stage, false);
      case "metal-slug-squad":
        return makeContraGame(stage, true);
      case "adventure-island-runner":
        return makeAdventureIslandGame(stage);
      case "double-dragon-quest":
        return makeDoubleDragonGame(stage);
      case "alien-planet-blaster":
        return makeAlienBlasterGame(stage);
      case "super-jumper":
        return makeSuperJumperGame(stage);
      case "sky-striker-1945":
        return makeSkyStrikerGame(stage);
      case "kung-fu-master":
        return makeKungFuGame(stage);
      case "retro-brick-smash":
        return makeBrickSmashGame(stage);
      case "retro-block-stack":
        return makeBlockStackGame(stage);
      default:
        return makeContraGame(stage, false);
    }
  }

  /* --------------------------------------------------------------------------
   * GAME 1 & 2: CONTRA COMMANDO & METAL SLUG SQUAD
   * ------------------------------------------------------------------------ */
  function makeContraGame(stage, isMetalSlug) {
    const fx = makeFxSystem();
    const levelLen = 2200 + stage * 300;
    const groundY = 304;
    const platforms = [];
    for (let x = 220; x < levelLen - 480; x += 210) {
      platforms.push({ x, y: 218 - (x % 2) * 26, w: 96, h: 12 });
    }

    const player = {
      x: 60,
      y: groundY - 34,
      w: 22,
      h: 34,
      vx: 0,
      vy: 0,
      dir: 1,
      grounded: true,
      invuln: 0,
      fireCd: 0,
      weapon: "STD", // STD, S (Spread), R (Rapid), H (Heavy), RKT (Rocket)
      inTank: false,
      tankHp: 3
    };

    const tank = isMetalSlug
      ? { x: 420, y: groundY - 32, w: 46, h: 32, active: true, hp: 3 }
      : null;

    const bullets = [];
    const eBullets = [];
    const enemies = [];
    const powerups = [];

    for (let x = 320; x < levelLen - 520; x += 155 - Math.min(45, stage * 8)) {
      const isTurret = x % 310 === 0;
      enemies.push({
        x,
        y: isTurret ? groundY - 28 : groundY - 32,
        w: isTurret ? 28 : 22,
        h: isTurret ? 28 : 32,
        hp: isTurret ? 3 + stage : 2,
        kind: isTurret ? "turret" : "soldier",
        cd: 1.0 + Math.random(),
        vx: isTurret ? 0 : -55
      });
    }

    const pTypes = isMetalSlug ? ["H", "RKT"] : ["S", "R"];
    for (let i = 0; i < 4; i++) {
      powerups.push({
        x: 340 + i * 440,
        y: 170,
        w: 20,
        h: 20,
        type: pTypes[i % pTypes.length],
        taken: false
      });
    }

    const boss = {
      x: levelLen - 160,
      y: groundY - 96,
      w: 84,
      h: 96,
      hp: 26 + stage * 10,
      maxHp: 26 + stage * 10,
      cd: 1.2,
      active: false,
      dir: -1
    };

    let camX = 0;

    function fireWeapon() {
      const wpn = player.inTank ? "TANK" : player.weapon;
      const aimX = input.left ? -1 : input.right ? 1 : player.dir;
      const aimY = input.up || input.c ? -1 : input.down && !player.grounded ? 1 : 0;
      const norm = Math.hypot(aimX, aimY) || 1;
      const dx = (aimX === 0 && aimY !== 0) ? 0 : aimX / norm;
      const dy = aimY / norm;
      const bx = player.x + player.w / 2;
      const by = player.y + (player.inTank ? 10 : 12);

      const mx = player.dir > 0 ? player.x + player.w + 4 : player.x - 6;
      fx.muzzle(mx, by, player.dir < 0);

      if (wpn === "TANK") {
        bullets.push({ x: bx, y: by, vx: player.dir * 340, vy: -80, r: 6, dmg: 3, grav: 240, smoke: true, color: "#fbbf24" });
        audio.sfx("explosion");
        player.fireCd = 0.34;
      } else if (wpn === "S") {
        const base = Math.atan2(dy, dx);
        for (let a = -0.32; a <= 0.321; a += 0.16) {
          bullets.push({
            x: bx,
            y: by,
            vx: Math.cos(base + a) * 390,
            vy: Math.sin(base + a) * 390,
            r: 4,
            dmg: 1,
            color: "#ff4d6d"
          });
        }
        audio.sfx("spread");
        player.fireCd = 0.24;
      } else if (wpn === "RKT") {
        bullets.push({ x: bx, y: by, vx: dx * 320, vy: dy * 320, r: 6, dmg: 3, smoke: true, color: "#f97316" });
        audio.sfx("spread");
        player.fireCd = 0.28;
      } else if (wpn === "R" || wpn === "H") {
        bullets.push({ x: bx, y: by, vx: dx * 440, vy: dy * 440, r: 4, dmg: 1.5, color: "#00f0ff" });
        audio.sfx("shoot");
        player.fireCd = 0.11;
      } else {
        bullets.push({ x: bx, y: by, vx: dx * 370, vy: dy * 370, r: 4, dmg: 1, color: "#fde047" });
        audio.sfx("shoot");
        player.fireCd = 0.22;
      }
    }

    function hurtPlayer() {
      if (player.invuln > 0) return;
      if (player.inTank) {
        player.tankHp--;
        player.invuln = 1.0;
        audio.sfx("hit");
        fx.burst(player.x + 15, player.y + 15, "#fbbf24", 12);
        if (player.tankHp <= 0) {
          player.inTank = false;
          appState.weaponLabel = player.weapon;
          fx.popText(player.x, player.y, "TANK LOST!", "#ef4444");
        }
        return;
      }
      appState.lives--;
      player.invuln = 1.6;
      player.weapon = "STD";
      appState.weaponLabel = "STD";
      audio.sfx("hit");
      fx.burst(player.x + 10, player.y + 16, "#ef4444", 14);
      updateHudDom();
      if (appState.lives <= 0) triggerGameOver();
    }

    return {
      update(dt) {
        if (player.invuln > 0) player.invuln -= dt;
        if (player.fireCd > 0) player.fireCd -= dt;

        // Mount / dismount Mini Slug Tank
        if (isMetalSlug && input.just("c")) {
          if (player.inTank) {
            player.inTank = false;
            tank.x = player.x;
            tank.y = groundY - tank.h;
            tank.active = true;
            tank.hp = player.tankHp;
            appState.weaponLabel = player.weapon;
          } else if (tank.active && aabb(player, tank)) {
            player.inTank = true;
            player.tankHp = tank.hp;
            tank.active = false;
            appState.weaponLabel = "SLUG TANK";
            audio.sfx("powerup");
            fx.popText(player.x, player.y - 10, "SLUG TANK!", "#fbbf24");
          }
          updateHudDom();
        }

        const speed = player.inTank ? 155 : 175;
        player.vx = 0;
        if (input.left) {
          player.vx = -speed;
          player.dir = -1;
        }
        if (input.right) {
          player.vx = speed;
          player.dir = 1;
        }

        if (input.just("a") && player.grounded) {
          player.vy = -370;
          player.grounded = false;
          audio.sfx("jump");
        }

        player.vy += 900 * dt;
        player.x = clamp(player.x + player.vx * dt, camX + 10, levelLen - 40);
        const prevBottom = player.y + player.h;
        player.y += player.vy * dt;
        player.grounded = false;

        if (!player.inTank && player.vy >= 0 && !input.down) {
          for (const pl of platforms) {
            if (player.x + player.w > pl.x && player.x < pl.x + pl.w && prevBottom <= pl.y + 4 && player.y + player.h >= pl.y) {
              player.y = pl.y - player.h;
              player.vy = 0;
              player.grounded = true;
            }
          }
        }
        if (player.y + player.h >= groundY) {
          player.y = groundY - player.h;
          player.vy = 0;
          player.grounded = true;
        }

        if (input.b && player.fireCd <= 0) {
          fireWeapon();
        }

        camX = clamp(Math.max(camX, player.x - 160), 0, levelLen - W);

        // Powerups
        for (const p of powerups) {
          if (!p.taken && aabb(player, p)) {
            p.taken = true;
            player.weapon = p.type;
            if (!player.inTank) appState.weaponLabel = p.type;
            audio.sfx("powerup");
            appState.score += 100;
            fx.popText(p.x, p.y, `[${p.type}] UPGRADE!`, "#00f0ff");
            updateHudDom();
          }
        }

        // Bullets
        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i];
          if (b.grav) b.vy += b.grav * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.smoke && Math.random() < 0.55) fx.smoke(b.x, b.y);
          if (b.x < camX - 20 || b.x > camX + W + 20 || b.y > groundY + 10 || b.y < -20) {
            bullets.splice(i, 1);
            continue;
          }
          let hit = false;
          for (let j = enemies.length - 1; j >= 0; j--) {
            const en = enemies[j];
            if (b.x + b.r > en.x && b.x - b.r < en.x + en.w && b.y + b.r > en.y && b.y - b.r < en.y + en.h) {
              en.hp -= b.dmg;
              hit = true;
              fx.burst(b.x, b.y, "#fbbf24", 5);
              if (en.hp <= 0) {
                audio.sfx("explosion");
                fx.explode(en.x + en.w / 2, en.y + en.h / 2, 30);
                appState.score += 120;
                updateHudDom();
                enemies.splice(j, 1);
              }
              break;
            }
          }
          if (!hit && boss.active && b.x + b.r > boss.x && b.x - b.r < boss.x + boss.w && b.y + b.r > boss.y && b.y - b.r < boss.y + boss.h) {
            boss.hp -= b.dmg;
            hit = true;
            fx.burst(b.x, b.y, "#00f0ff", 6);
            if (boss.hp <= 0) {
              audio.sfx("explosion");
              fx.explode(boss.x + boss.w / 2, boss.y + boss.h / 2, 64);
              appState.score += 1000;
              updateHudDom();
              triggerStageClear();
              return;
            }
          }
          if (hit) bullets.splice(i, 1);
        }

        // Enemies
        for (let i = enemies.length - 1; i >= 0; i--) {
          const en = enemies[i];
          if (en.x > camX + W + 80 || en.x < camX - 60) continue;
          if (en.kind === "soldier") {
            en.x += en.vx * dt;
          }
          en.cd -= dt;
          if (en.cd <= 0) {
            en.cd = Math.max(0.85, 2.0 - stage * 0.12);
            const ang = Math.atan2(player.y - en.y, player.x - en.x);
            eBullets.push({ x: en.x + en.w / 2, y: en.y + 10, vx: Math.cos(ang) * 165, vy: Math.sin(ang) * 165 });
          }
          if (aabb(player, en)) hurtPlayer();
        }

        // Boss
        if (camX >= levelLen - W - 40 && !boss.active) {
          boss.active = true;
          showBanner(isMetalSlug ? "⚠️ IRON BOSS TANK!" : "⚠️ ALIEN CORE BOSS!", 2.0);
        }
        if (boss.active) {
          boss.y = groundY - boss.h + Math.sin(appState.elapsedSec * 2.5) * 6;
          boss.cd -= dt;
          if (boss.cd <= 0) {
            boss.cd = Math.max(0.65, 1.3 - stage * 0.1);
            for (let k = -1; k <= 1; k++) {
              eBullets.push({ x: boss.x, y: boss.y + 38, vx: -195, vy: k * 55 });
            }
          }
        }

        // Enemy bullets
        for (let i = eBullets.length - 1; i >= 0; i--) {
          const eb = eBullets[i];
          eb.x += eb.vx * dt;
          eb.y += eb.vy * dt;
          if (eb.x < camX - 20 || eb.x > camX + W + 20 || eb.y > H || eb.y < 0) {
            eBullets.splice(i, 1);
            continue;
          }
          if (eb.x > player.x && eb.x < player.x + player.w && eb.y > player.y && eb.y < player.y + player.h) {
            eBullets.splice(i, 1);
            hurtPlayer();
          }
        }

        fx.update(dt);
      },

      draw() {
        const S = window.RetroSprites;
        const animTick = Math.floor(appState.elapsedSec * 9);

        // Multi-layer parallax sky & distant scenery
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, isMetalSlug ? "#431407" : "#071a2f");
        grad.addColorStop(0.65, isMetalSlug ? "#9a3412" : "#0b2e26");
        grad.addColorStop(1, isMetalSlug ? "#451a03" : "#052e16");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Layer 1: Distant mountains / desert mesas (0.2x parallax)
        ctx.fillStyle = isMetalSlug ? "#57260b" : "#0f3d2e";
        for (let i = -1; i < Math.ceil(W / 140) + 2; i++) {
          const mx = i * 140 - ((camX * 0.2) % 140);
          ctx.beginPath();
          ctx.moveTo(mx, groundY);
          ctx.lineTo(mx + 70, 145 + (Math.abs(i) % 2) * 30);
          ctx.lineTo(mx + 140, groundY);
          ctx.fill();
        }

        // Layer 2: Contra animated waterfall & jungle canopy OR Metal Slug warzone ruins (0.45x parallax)
        if (!isMetalSlug) {
          for (let i = -1; i < Math.ceil(W / 240) + 2; i++) {
            const wx = i * 240 - ((camX * 0.45) % 240) + 60;
            ctx.fillStyle = "#0284c7";
            ctx.fillRect(wx, 75, 44, groundY - 75);
            ctx.fillStyle = "#7dd3fc";
            for (let f = 0; f < 6; f++) {
              const fy = 80 + ((f * 38 + appState.elapsedSec * 140) % (groundY - 85));
              ctx.fillRect(wx + 6 + (f % 3) * 11, fy, 4, 16);
            }
          }
          // Jungle canopy silhouettes
          ctx.fillStyle = "#14532d";
          for (let i = -1; i < Math.ceil(W / 90) + 2; i++) {
            const tx = i * 90 - ((camX * 0.55) % 90);
            ctx.fillRect(tx + 34, 180, 12, groundY - 180);
            ctx.beginPath();
            ctx.arc(tx + 40, 175, 34, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Ruined stone arches & sandbags
          for (let i = -1; i < Math.ceil(W / 180) + 2; i++) {
            const rx = i * 180 - ((camX * 0.45) % 180) + 30;
            ctx.fillStyle = "#78350f";
            ctx.fillRect(rx, 185, 16, groundY - 185);
            ctx.fillRect(rx + 44, 200, 16, groundY - 200);
            ctx.fillRect(rx - 4, 180, 68, 12);
          }
        }

        // Ground & Steel Truss Bridge (Contra) / Cracked Warzone Road (Metal Slug)
        ctx.fillStyle = isMetalSlug ? "#451a03" : "#1e293b";
        ctx.fillRect(0, groundY, W, H - groundY);
        ctx.fillStyle = isMetalSlug ? "#d97706" : "#64748b";
        ctx.fillRect(0, groundY, W, 5);
        ctx.strokeStyle = isMetalSlug ? "#78350f" : "#334155";
        ctx.lineWidth = 2;
        for (let bx = -((camX) % 32); bx < W + 32; bx += 32) {
          ctx.beginPath();
          ctx.moveTo(bx, groundY + 5);
          ctx.lineTo(bx + 16, H);
          ctx.lineTo(bx + 32, groundY + 5);
          ctx.stroke();
        }

        // Platforms (steel girders)
        for (const pl of platforms) {
          if (pl.x + pl.w < camX || pl.x > camX + W) continue;
          ctx.fillStyle = "#334155";
          ctx.fillRect(pl.x - camX, pl.y, pl.w, pl.h);
          ctx.fillStyle = "#94a3b8";
          ctx.fillRect(pl.x - camX, pl.y, pl.w, 3);
        }

        // Flying / Glowing Powerup Capsules
        for (const p of powerups) {
          if (p.taken) continue;
          const bob = Math.sin(appState.elapsedSec * 5 + p.x) * 4;
          const spr = p.type === "S" || p.type === "RKT" ? "capsule_s" : "capsule_r";
          S?.draw(ctx, spr, p.x - camX - 2, p.y + bob, false, 0, 24, 14);
        }

        // Parked SV-001 Slug Tank
        if (tank && tank.active) {
          S?.draw(ctx, "sv001_tank", tank.x - camX - 4, tank.y - 2, false, animTick, 56, 34);
        }

        // Enemies (16-bit Soldiers & Armored Turrets)
        for (const en of enemies) {
          if (en.x + en.w < camX || en.x > camX + W) continue;
          if (en.kind === "turret") {
            S?.draw(ctx, "turret", en.x - camX - 4, en.y, false, 0, 36, 28);
          } else {
            S?.draw(ctx, "soldier_run", en.x - camX - 2, en.y - 2, true, animTick, 26, 34);
          }
        }

        // Giant Mechanical Boss
        if (boss.active) {
          S?.draw(ctx, "contra_boss", boss.x - camX, boss.y, false, 0, boss.w, boss.h);
        }

        // Player (Bandana Commando / Slug Hero / SV-001 Tank)
        if (player.invuln <= 0 || Math.floor(player.invuln * 16) % 2 === 0) {
          const flip = player.dir < 0;
          if (player.inTank) {
            S?.draw(ctx, "sv001_tank", player.x - camX - 10, player.y, flip, player.vx !== 0 ? animTick : 0, 56, 34);
          } else if (!player.grounded) {
            S?.draw(ctx, "contra_jump", player.x - camX - 2, player.y + 4, flip, 0, 26, 26);
          } else {
            const key = isMetalSlug ? "slug_hero" : "contra_run";
            const fr = player.vx !== 0 ? animTick : 1;
            S?.draw(ctx, key, player.x - camX - 2, player.y - 2, flip, fr, 26, 36);
          }
        }

        // Bullets
        for (const b of bullets) {
          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.arc(b.x - camX, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#fb7185";
        for (const eb of eBullets) {
          ctx.beginPath();
          ctx.arc(eb.x - camX, eb.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        fx.draw(camX);
        draw16BitHud(boss, isMetalSlug ? "IRON BOSS" : "CORE BOSS");
      }
    };
  }

  /* --------------------------------------------------------------------------
   * GAME 3: ADVENTURE ISLAND RUNNER
   * ------------------------------------------------------------------------ */
  function makeAdventureIslandGame(stage) {
    const fx = makeFxSystem();
    const groundY = 302;
    const goalX = 2400 + stage * 300;
    const player = {
      x: 70,
      y: groundY - 32,
      w: 22,
      h: 32,
      vy: 0,
      grounded: true,
      skateboard: false,
      energy: 100,
      axeCd: 0,
      invuln: 0
    };

    const axes = [];
    const fruits = [];
    const obstacles = [];
    const skatePickup = { x: 480, y: groundY - 26, w: 26, h: 18, taken: false };

    for (let x = 220; x < goalX - 160; x += 130) {
      fruits.push({ x, y: groundY - 75 - (x % 3) * 24, w: 18, h: 18, taken: false });
    }
    for (let x = 310; x < goalX - 180; x += 185 - Math.min(40, stage * 8)) {
      const kind = x % 2 === 0 ? "rock" : "snake";
      obstacles.push({ x, y: groundY - 24, w: 24, h: 24, kind, alive: true });
    }

    let camX = 0;

    return {
      update(dt) {
        if (player.invuln > 0) player.invuln -= dt;
        if (player.axeCd > 0) player.axeCd -= dt;

        // Energy drains while moving
        if (appState.hasMadeFirstMove) {
          player.energy -= (3.6 + stage * 0.4) * dt;
          if (player.energy <= 0) {
            player.energy = 0;
            triggerGameOver();
            return;
          }
        }

        const baseSpeed = player.skateboard ? 225 : 155;
        const speed = input.c ? baseSpeed * 1.25 : input.left ? baseSpeed * 0.6 : baseSpeed;
        if (appState.hasMadeFirstMove) {
          player.x += speed * dt;
        }

        if (input.just("a") && player.grounded) {
          player.vy = -395;
          player.grounded = false;
          audio.sfx("jump");
        }
        player.vy += 940 * dt;
        player.y += player.vy * dt;
        if (player.y + player.h >= groundY) {
          player.y = groundY - player.h;
          player.vy = 0;
          player.grounded = true;
        }

        if (input.just("b") && player.axeCd <= 0) {
          axes.push({ x: player.x + 18, y: player.y + 8, vx: 290, vy: -190, rot: 0 });
          player.axeCd = 0.28;
          audio.sfx("shoot");
        }

        camX = Math.max(0, player.x - 110);

        if (!skatePickup.taken && aabb(player, skatePickup)) {
          skatePickup.taken = true;
          player.skateboard = true;
          appState.weaponLabel = "SKATE";
          audio.sfx("powerup");
          fx.popText(player.x, player.y, "SKATEBOARD!", "#00f0ff");
          updateHudDom();
        }

        for (const f of fruits) {
          if (!f.taken && aabb(player, f)) {
            f.taken = true;
            player.energy = Math.min(100, player.energy + 18);
            appState.score += 50;
            audio.sfx("coin");
            fx.popText(f.x, f.y, "+ENERGY", "#10b981");
            updateHudDom();
          }
        }

        for (let i = axes.length - 1; i >= 0; i--) {
          const ax = axes[i];
          ax.vy += 650 * dt;
          ax.x += ax.vx * dt;
          ax.y += ax.vy * dt;
          ax.rot += 12 * dt;
          if (ax.y > groundY || ax.x > camX + W + 20) {
            axes.splice(i, 1);
            continue;
          }
          for (const ob of obstacles) {
            if (ob.alive && ax.x > ob.x && ax.x < ob.x + ob.w && ax.y > ob.y && ax.y < ob.y + ob.h) {
              ob.alive = false;
              axes.splice(i, 1);
              appState.score += 100;
              audio.sfx("hit");
              fx.burst(ob.x + 12, ob.y + 12, "#fbbf24", 10);
              updateHudDom();
              break;
            }
          }
        }

        for (const ob of obstacles) {
          if (ob.alive && aabb(player, ob) && player.invuln <= 0) {
            if (player.skateboard) {
              player.skateboard = false;
              ob.alive = false;
              player.invuln = 1.2;
              appState.weaponLabel = "AXE";
              audio.sfx("hit");
              fx.popText(player.x, player.y, "SHIELD SAVED!", "#fbbf24");
              updateHudDom();
            } else {
              ob.alive = false;
              appState.lives--;
              player.invuln = 1.4;
              audio.sfx("hit");
              updateHudDom();
              if (appState.lives <= 0) triggerGameOver();
            }
          }
        }

        if (player.x >= goalX) {
          appState.score += 500;
          updateHudDom();
          triggerStageClear();
        }
        fx.update(dt);
      },

      draw() {
        const S = window.RetroSprites;
        const animTick = Math.floor(appState.elapsedSec * 10);
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#0284c7");
        g.addColorStop(0.65, "#38bdf8");
        g.addColorStop(1, "#bae6fd");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        // Tropical ocean horizon & distant islands (0.2x parallax)
        ctx.fillStyle = "#0369a1";
        ctx.fillRect(0, groundY - 46, W, 46);
        ctx.fillStyle = "#7dd3fc";
        for (let i = -1; i < Math.ceil(W / 120) + 2; i++) {
          const wx = i * 120 - ((camX * 0.2) % 120);
          ctx.fillRect(wx + 12, groundY - 36, 48, 3);
        }

        // Swaying palm trees (0.45x parallax)
        for (let i = -1; i < Math.ceil(W / 160) + 2; i++) {
          const px = i * 160 - ((camX * 0.45) % 160) + 40;
          ctx.fillStyle = "#92400e";
          ctx.fillRect(px, groundY - 110, 10, 110);
          ctx.fillStyle = "#16a34a";
          ctx.beginPath();
          ctx.ellipse(px - 14, groundY - 110, 22, 8, -0.3, 0, Math.PI * 2);
          ctx.ellipse(px + 24, groundY - 110, 22, 8, 0.3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Beach & lush grass ground
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(0, groundY, W, 10);
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(0, groundY + 10, W, 12);
        ctx.fillStyle = "#92400e";
        ctx.fillRect(0, groundY + 22, W, H - groundY);

        // Energy bar
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(10, 28, 130, 10);
        ctx.fillStyle = player.energy > 30 ? "#22c55e" : "#ef4444";
        ctx.fillRect(12, 30, 126 * (player.energy / 100), 6);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "left";
        ctx.fillText("VITALITY", 16, 36);

        // Goal Totem
        ctx.fillStyle = "#d97706";
        ctx.fillRect(goalX - camX, groundY - 88, 28, 88);
        ctx.fillStyle = "#78350f";
        ctx.fillRect(goalX - camX + 4, groundY - 76, 20, 14);
        ctx.fillStyle = "#fef08a";
        ctx.fillText("GOAL", goalX - camX + 2, groundY - 94);

        // Tropical Pineapples
        for (const f of fruits) {
          if (f.taken) continue;
          S?.draw(ctx, "fruit_pine", f.x - camX - 2, f.y - 2, false, 0, 22, 22);
        }

        // Skate pickup
        if (!skatePickup.taken) {
          ctx.fillStyle = "#ec4899";
          ctx.fillRect(skatePickup.x - camX, skatePickup.y, skatePickup.w, 8);
          ctx.fillStyle = "#fde047";
          ctx.fillRect(skatePickup.x - camX + 3, skatePickup.y + 8, 5, 5);
          ctx.fillRect(skatePickup.x - camX + 18, skatePickup.y + 8, 5, 5);
        }

        // Obstacles (Snails, Cobras & Campfires)
        for (const ob of obstacles) {
          if (!ob.alive) continue;
          if (ob.kind === "rock") {
            S?.draw(ctx, "snail", ob.x - camX, ob.y + 4, false, 0, 24, 20);
          } else {
            S?.draw(ctx, "cobra", ob.x - camX, ob.y + 2, true, 0, 24, 22);
          }
        }

        // Spinning Stone Axes
        for (const ax of axes) {
          S?.draw(ctx, "axe_spin", ax.x - camX - 8, ax.y - 8, false, animTick, 16, 16);
        }

        // Islander Player
        if (player.invuln <= 0 || Math.floor(player.invuln * 16) % 2 === 0) {
          const spr = player.skateboard ? "islander_skate" : "islander_run";
          S?.draw(ctx, spr, player.x - camX - 2, player.y - 2, false, animTick, 26, 34);
        }
        fx.draw(camX);
        draw16BitHud();
      }
    };
  }

  /* --------------------------------------------------------------------------
   * GAME 4: DOUBLE DRAGON STREET QUEST
   * ------------------------------------------------------------------------ */
  function makeDoubleDragonGame(stage) {
    const fx = makeFxSystem();
    const laneTop = 195;
    const laneBottom = 330;
    const player = {
      x: 90,
      y: 260,
      z: 0,
      vz: 0,
      dir: 1,
      hp: 6,
      maxHp: 6,
      atkTimer: 0,
      atkKind: "",
      combo: 0,
      invuln: 0
    };

    const enemies = [];
    const waves = 2 + stage;
    for (let w = 0; w < waves; w++) {
      const count = 3 + stage;
      for (let i = 0; i < count; i++) {
        enemies.push({
          x: 340 + w * 320 + i * 48,
          y: laneTop + 20 + (i % 3) * 35,
          hp: 3 + (w === waves - 1 && i === count - 1 ? stage * 3 : 0),
          boss: w === waves - 1 && i === count - 1,
          cd: 0.7 + Math.random() * 0.6,
          hitFlash: 0
        });
      }
    }

    let camX = 0;

    function doAttack(kind) {
      if (player.atkTimer > 0) return;
      player.atkKind = kind;
      player.atkTimer = kind === "spin" ? 0.34 : 0.22;
      player.combo = (player.combo + 1) % 3;
      audio.sfx("punch");

      const reach = kind === "spin" ? 56 : 44;
      const dmg = kind === "spin" || player.z > 5 ? 2 : 1;
      for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        const dx = en.x - player.x;
        const inFront = kind === "spin" ? Math.abs(dx) < reach : dx * player.dir > -10 && dx * player.dir < reach;
        if (inFront && Math.abs(en.y - player.y) < 32) {
          en.hp -= dmg;
          en.hitFlash = 0.16;
          en.x += (dx >= 0 ? 1 : -1) * 18;
          fx.burst(en.x, en.y - 20, "#fbbf24", 8);
          if (en.hp <= 0) {
            appState.score += en.boss ? 600 : 150;
            audio.sfx("explosion");
            fx.popText(en.x, en.y - 36, en.boss ? "BOSS KO!" : "KO!", "#ec4899");
            enemies.splice(i, 1);
            updateHudDom();
          }
        }
      }
    }

    return {
      update(dt) {
        if (player.invuln > 0) player.invuln -= dt;
        if (player.atkTimer > 0) player.atkTimer -= dt;

        const spd = 145;
        if (input.left) {
          player.x -= spd * dt;
          player.dir = -1;
        }
        if (input.right) {
          player.x += spd * dt;
          player.dir = 1;
        }
        if (input.up) player.y -= spd * 0.75 * dt;
        if (input.down) player.y += spd * 0.75 * dt;
        player.y = clamp(player.y, laneTop, laneBottom);
        player.x = Math.max(camX + 20, player.x);

        if (input.just("a") && player.z === 0) {
          player.vz = 320;
          audio.sfx("jump");
        }
        if (player.z > 0 || player.vz > 0) {
          player.z += player.vz * dt;
          player.vz -= 900 * dt;
          if (player.z <= 0) {
            player.z = 0;
            player.vz = 0;
          }
        }

        if (input.just("b")) doAttack("punch");
        if (input.just("c")) doAttack("spin");

        camX = Math.max(camX, player.x - 160);

        for (const en of enemies) {
          if (en.hitFlash > 0) en.hitFlash -= dt;
          if (en.x > camX + W + 40) continue;
          const dx = player.x - en.x;
          const dy = player.y - en.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 30) {
            const es = en.boss ? 85 : 70;
            en.x += (dx / dist) * es * dt;
            en.y += (dy / dist) * es * 0.7 * dt;
          } else {
            en.cd -= dt;
            if (en.cd <= 0 && player.invuln <= 0 && player.z < 18) {
              en.cd = 1.0;
              player.hp--;
              player.invuln = 0.9;
              audio.sfx("hit");
              fx.burst(player.x, player.y - 24, "#ef4444", 10);
              if (player.hp <= 0) {
                appState.lives--;
                updateHudDom();
                if (appState.lives <= 0) triggerGameOver();
                else player.hp = player.maxHp;
              }
            }
          }
        }

        if (enemies.length === 0) {
          triggerStageClear();
        }
        fx.update(dt);
      },

      draw() {
        const S = window.RetroSprites;
        const animTick = Math.floor(appState.elapsedSec * 8);

        // Neon City Alley Skyline
        const sky = ctx.createLinearGradient(0, 0, 0, laneTop);
        sky.addColorStop(0, "#090d1a");
        sky.addColorStop(1, "#1e1b4b");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, laneTop - 15);

        for (let i = -1; i < Math.ceil(W / 110) + 2; i++) {
          const bx = i * 110 - ((camX * 0.35) % 110);
          ctx.fillStyle = Math.abs(i) % 2 ? "#1e1b4b" : "#312e81";
          ctx.fillRect(bx, 32, 86, laneTop - 47);
          ctx.fillStyle = Math.abs(i) % 2 ? "#ec4899" : "#00f0ff";
          ctx.fillRect(bx + 14, 54, 22, 8);
          ctx.fillStyle = "#fde047";
          ctx.fillRect(bx + 48, 84, 10, 12);
          ctx.fillRect(bx + 18, 108, 10, 12);
        }

        // Steel bridge railing & street asphalt
        ctx.fillStyle = "#475569";
        ctx.fillRect(0, laneTop - 22, W, 8);
        ctx.fillStyle = "#334155";
        ctx.fillRect(0, laneTop - 15, W, H - laneTop + 15);
        ctx.fillStyle = "#facc15";
        for (let x = -((camX) % 48); x < W + 48; x += 48) {
          ctx.fillRect(x, 265, 24, 4);
        }

        // HP bar
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(10, 28, 110, 10);
        ctx.fillStyle = "#10b981";
        ctx.fillRect(12, 30, 106 * (player.hp / player.maxHp), 6);

        // Sort by Y for 2.5D depth
        const actors = [
          ...enemies.map((e) => ({ ...e, isPlayer: false })),
          { ...player, isPlayer: true }
        ].sort((a, b) => a.y - b.y);

        for (const a of actors) {
          const sx = a.x - camX;
          const sy = a.y - (a.z || 0);
          ctx.fillStyle = "rgba(0,0,0,0.4)";
          ctx.beginPath();
          ctx.ellipse(sx, a.y, 16, 5, 0, 0, Math.PI * 2);
          ctx.fill();

          if (a.isPlayer) {
            const spr = player.atkTimer > 0 ? "dd_hero_punch" : "dd_hero_walk";
            const moving = input.left || input.right || input.up || input.down;
            S?.draw(ctx, spr, sx - 18, sy - 46, player.dir < 0, moving ? animTick : 0, 36, 46);
          } else if (a.boss) {
            S?.draw(ctx, "dd_boss", sx - 22, sy - 54, a.x > player.x, 0, 44, 54);
          } else {
            S?.draw(ctx, "dd_thug", sx - 18, sy - 46, a.x > player.x, animTick, 36, 46);
          }
        }
        fx.draw(camX);
        draw16BitHud();
      }
    };
  }

  /* --------------------------------------------------------------------------
   * GAME 5: ALIEN PLANET BLASTER (JETPACK SCI-FI)
   * ------------------------------------------------------------------------ */
  function makeAlienBlasterGame(stage) {
    const fx = makeFxSystem();
    const player = { x: 80, y: 180, w: 24, h: 28, vy: 0, fuel: 100, weapon: "PLASMA", cd: 0, invuln: 0 };
    const bullets = [];
    const eBullets = [];
    const aliens = [];
    const pickups = [
      { x: 240, y: 120, type: "LASER", taken: false },
      { x: 340, y: 210, type: "TRIPLE", taken: false }
    ];

    let waveLeft = 10 + stage * 4;
    let spawnTimer = 0.6;
    const boss = { active: false, x: W + 40, y: 130, w: 68, h: 88, hp: 28 + stage * 10, maxHp: 28 + stage * 10, cd: 1.0 };

    function hurt() {
      if (player.invuln > 0) return;
      appState.lives--;
      player.invuln = 1.4;
      audio.sfx("hit");
      fx.burst(player.x + 12, player.y + 14, "#ef4444", 12);
      updateHudDom();
      if (appState.lives <= 0) triggerGameOver();
    }

    return {
      update(dt) {
        if (player.invuln > 0) player.invuln -= dt;
        if (player.cd > 0) player.cd -= dt;

        const spd = 175;
        if (input.left) player.x -= spd * dt;
        if (input.right) player.x += spd * dt;
        player.x = clamp(player.x, 12, W - 40);

        if ((input.a || input.up) && player.fuel > 0) {
          player.vy -= 560 * dt;
          player.fuel = Math.max(0, player.fuel - 26 * dt);
          if (Math.random() < 0.4) fx.burst(player.x + 6, player.y + player.h, "#00f0ff", 1, 50);
        } else {
          player.vy += 360 * dt;
          player.fuel = Math.min(100, player.fuel + 30 * dt);
        }
        player.vy = clamp(player.vy, -210, 220);
        player.y = clamp(player.y + player.vy * dt, 18, H - 46);

        if (input.b && player.cd <= 0) {
          if (player.weapon === "TRIPLE") {
            [-80, 0, 80].forEach((vy) => bullets.push({ x: player.x + 24, y: player.y + 12, vx: 390, vy, dmg: 1, color: "#a855f7" }));
            player.cd = 0.2;
          } else if (player.weapon === "LASER") {
            bullets.push({ x: player.x + 24, y: player.y + 12, vx: 490, vy: 0, dmg: 2, w: 18, color: "#00f0ff" });
            player.cd = 0.14;
          } else {
            bullets.push({ x: player.x + 24, y: player.y + 12, vx: 370, vy: 0, dmg: 1, color: "#22c55e" });
            player.cd = 0.19;
          }
          audio.sfx("shoot");
        }

        for (const p of pickups) {
          if (!p.taken && Math.hypot(player.x - p.x, player.y - p.y) < 28) {
            p.taken = true;
            player.weapon = p.type;
            appState.weaponLabel = p.type;
            audio.sfx("powerup");
            fx.popText(p.x, p.y, p.type, "#00f0ff");
            updateHudDom();
          }
        }

        if (waveLeft > 0) {
          spawnTimer -= dt;
          if (spawnTimer <= 0) {
            spawnTimer = Math.max(0.55, 1.3 - stage * 0.1);
            waveLeft--;
            aliens.push({
              x: W + 20,
              y: 40 + Math.random() * (H - 110),
              w: 24,
              h: 24,
              vx: -(90 + Math.random() * 60),
              hp: 2,
              cd: 1.1
            });
          }
        } else if (aliens.length === 0 && !boss.active) {
          boss.active = true;
          showBanner("⚠️ ALIEN QUEEN!", 2.0);
        }

        for (let i = aliens.length - 1; i >= 0; i--) {
          const al = aliens[i];
          al.x += al.vx * dt;
          al.y += Math.sin(appState.elapsedSec * 4 + i) * 40 * dt;
          al.cd -= dt;
          if (al.cd <= 0) {
            al.cd = 1.6;
            eBullets.push({ x: al.x, y: al.y + 12, vx: -175, vy: 0 });
          }
          if (aabb(player, al)) hurt();
          if (al.x < -30) aliens.splice(i, 1);
        }

        if (boss.active) {
          boss.x = Math.max(W - 95, boss.x - 60 * dt);
          boss.y = 130 + Math.sin(appState.elapsedSec * 2.2) * 75;
          boss.cd -= dt;
          if (boss.cd <= 0) {
            boss.cd = 0.85;
            [-70, 0, 70].forEach((vy) => eBullets.push({ x: boss.x, y: boss.y + 44, vx: -195, vy }));
          }
        }

        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.x > W + 20) {
            bullets.splice(i, 1);
            continue;
          }
          let hit = false;
          for (let j = aliens.length - 1; j >= 0; j--) {
            const al = aliens[j];
            if (b.x > al.x && b.x < al.x + al.w && b.y > al.y && b.y < al.y + al.h) {
              al.hp -= b.dmg;
              hit = true;
              if (al.hp <= 0) {
                appState.score += 100;
                audio.sfx("explosion");
                fx.burst(al.x + 12, al.y + 12, "#a855f7", 10);
                aliens.splice(j, 1);
                updateHudDom();
              }
              break;
            }
          }
          if (!hit && boss.active && b.x > boss.x && b.x < boss.x + boss.w && b.y > boss.y && b.y < boss.y + boss.h) {
            boss.hp -= b.dmg;
            hit = true;
            fx.burst(b.x, b.y, "#00f0ff", 5);
            if (boss.hp <= 0) {
              appState.score += 1000;
              updateHudDom();
              triggerStageClear();
              return;
            }
          }
          if (hit) bullets.splice(i, 1);
        }

        for (let i = eBullets.length - 1; i >= 0; i--) {
          const eb = eBullets[i];
          eb.x += eb.vx * dt;
          eb.y += eb.vy * dt;
          if (eb.x < -10) {
            eBullets.splice(i, 1);
            continue;
          }
          if (eb.x > player.x && eb.x < player.x + player.w && eb.y > player.y && eb.y < player.y + player.h) {
            eBullets.splice(i, 1);
            hurt();
          }
        }
        fx.update(dt);
      },

      draw() {
        const S = window.RetroSprites;
        const animTick = Math.floor(appState.elapsedSec * 10);

        ctx.fillStyle = "#090418";
        ctx.fillRect(0, 0, W, H);
        // Starfield (0.2x parallax)
        ctx.fillStyle = "#fff";
        for (let i = 0; i < 42; i++) {
          const sx = ((i * 73 - appState.elapsedSec * (30 + (i % 3) * 20)) % W + W) % W;
          const sy = (i * 47) % H;
          ctx.fillRect(sx, sy, 2, 2);
        }

        // Alien Cavern Stalactites & Stalagmites (0.5x parallax)
        ctx.fillStyle = "#2e1065";
        for (let i = -1; i < Math.ceil(W / 64) + 2; i++) {
          const cx = i * 64 - ((appState.elapsedSec * 55) % 64);
          ctx.beginPath();
          ctx.moveTo(cx, 0);
          ctx.lineTo(cx + 32, 34 + (Math.abs(i) % 2) * 14);
          ctx.lineTo(cx + 64, 0);
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(cx, H);
          ctx.lineTo(cx + 32, H - 30 - (Math.abs(i) % 2) * 14);
          ctx.lineTo(cx + 64, H);
          ctx.fill();
        }

        // Fuel bar
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(10, 28, 100, 10);
        ctx.fillStyle = "#00f0ff";
        ctx.fillRect(12, 30, 96 * (player.fuel / 100), 6);

        // Pickups
        for (const p of pickups) {
          if (p.taken) continue;
          const spr = p.type === "LASER" ? "capsule_r" : "capsule_s";
          S?.draw(ctx, spr, p.x - 12, p.y - 7, false, 0, 24, 14);
        }

        // Xenomorph Drones
        for (const al of aliens) {
          S?.draw(ctx, "xenomorph", al.x - 2, al.y - 2, false, animTick, 28, 24);
        }

        // Bio-Mech Queen Boss
        if (boss.active) {
          S?.draw(ctx, "biomech_boss", boss.x, boss.y, false, 0, boss.w, boss.h);
        }

        // Space Marine with Jetpack Flames
        if (player.invuln <= 0 || Math.floor(player.invuln * 16) % 2 === 0) {
          S?.draw(ctx, "marine_jet", player.x - 4, player.y - 2, false, animTick, 32, 30);
        }

        for (const b of bullets) {
          ctx.fillStyle = b.color;
          ctx.fillRect(b.x, b.y - 2, b.w || 10, 4);
        }
        ctx.fillStyle = "#fb7185";
        for (const eb of eBullets) {
          ctx.beginPath();
          ctx.arc(eb.x, eb.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        fx.draw(0);
        draw16BitHud(boss, "BIO-MECH");
      }
    };
  }

  /* --------------------------------------------------------------------------
   * GAME 6: SUPER JUMPER (COIN-BLOCK PLATFORMER)
   * ------------------------------------------------------------------------ */
  function makeSuperJumperGame(stage) {
    const fx = makeFxSystem();
    const groundY = 304;
    const goalX = 2000 + stage * 240;
    const player = { x: 60, y: groundY - 28, w: 22, h: 28, vx: 0, vy: 0, grounded: true, big: false, invuln: 0 };

    const blocks = [];
    for (let x = 220; x < goalX - 240; x += 190) {
      blocks.push({ x, y: 205, w: 28, h: 28, kind: x % 380 === 0 ? "?" : "brick", used: false });
      blocks.push({ x: x + 28, y: 205, w: 28, h: 28, kind: "?", used: false });
      blocks.push({ x: x + 56, y: 205, w: 28, h: 28, kind: "brick", used: false });
    }

    const enemies = [];
    for (let x = 320; x < goalX - 200; x += 210 - Math.min(40, stage * 10)) {
      enemies.push({ x, y: groundY - 22, w: 22, h: 22, vx: -55, alive: true });
    }

    let camX = 0;

    return {
      update(dt) {
        if (player.invuln > 0) player.invuln -= dt;

        const spd = input.b ? 215 : 155;
        player.vx = 0;
        if (input.left) player.vx = -spd;
        if (input.right) player.vx = spd;

        if (input.just("a") && player.grounded) {
          player.vy = -420;
          player.grounded = false;
          audio.sfx("jump");
        }

        player.vy += 980 * dt;
        player.x = clamp(player.x + player.vx * dt, 10, goalX + 40);
        const prevY = player.y;
        player.y += player.vy * dt;
        player.grounded = false;

        for (const b of blocks) {
          if (aabb(player, b)) {
            if (player.vy > 0 && prevY + player.h <= b.y + 8) {
              player.y = b.y - player.h;
              player.vy = 0;
              player.grounded = true;
            } else if (player.vy < 0 && prevY >= b.y + b.h - 8) {
              player.y = b.y + b.h;
              player.vy = 20;
              if (b.kind === "?" && !b.used) {
                b.used = true;
                appState.score += 100;
                audio.sfx("coin");
                fx.popText(b.x + 14, b.y - 10, "+100", "#fbbf24");
                if (!player.big) {
                  player.big = true;
                  player.h = 36;
                  appState.weaponLabel = "SUPER";
                  audio.sfx("powerup");
                }
                updateHudDom();
              } else {
                audio.sfx("brick");
              }
            }
          }
        }

        if (player.y + player.h >= groundY) {
          player.y = groundY - player.h;
          player.vy = 0;
          player.grounded = true;
        }

        camX = clamp(player.x - 160, 0, goalX - W + 120);

        for (const en of enemies) {
          if (!en.alive) continue;
          if (en.x < camX + W + 40) en.x += en.vx * dt;
          if (aabb(player, en)) {
            if (player.vy > 0 && player.y + player.h - en.y < 14) {
              en.alive = false;
              player.vy = -280;
              appState.score += 150;
              audio.sfx("brick");
              fx.popText(en.x, en.y, "STOMP!", "#22c55e");
              updateHudDom();
            } else if (player.invuln <= 0) {
              if (player.big) {
                player.big = false;
                player.h = 28;
                player.invuln = 1.2;
                appState.weaponLabel = "STD";
                audio.sfx("hit");
              } else {
                appState.lives--;
                player.invuln = 1.4;
                audio.sfx("hit");
                updateHudDom();
                if (appState.lives <= 0) triggerGameOver();
              }
            }
          }
        }

        if (player.x >= goalX) {
          appState.score += 500;
          updateHudDom();
          triggerStageClear();
        }
        fx.update(dt);
      },

      draw() {
        const S = window.RetroSprites;
        const animTick = Math.floor(appState.elapsedSec * 9);

        // Blue sky gradient + drifting clouds + parallax green hills
        const sky = ctx.createLinearGradient(0, 0, 0, groundY);
        sky.addColorStop(0, "#0284c7");
        sky.addColorStop(1, "#7dd3fc");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        // Drifting clouds (0.2x parallax)
        ctx.fillStyle = "#f8fafc";
        for (let i = -1; i < Math.ceil(W / 150) + 2; i++) {
          const cx = i * 150 - ((camX * 0.2) % 150) + 25;
          const cy = 44 + (Math.abs(i) % 2) * 26;
          ctx.beginPath();
          ctx.arc(cx, cy, 16, 0, Math.PI * 2);
          ctx.arc(cx + 16, cy - 6, 18, 0, Math.PI * 2);
          ctx.arc(cx + 32, cy, 14, 0, Math.PI * 2);
          ctx.fill();
        }

        // Green hills (0.4x parallax)
        ctx.fillStyle = "#15803d";
        for (let i = -1; i < Math.ceil(W / 180) + 2; i++) {
          const hx = i * 180 - ((camX * 0.4) % 180) + 60;
          ctx.beginPath();
          ctx.arc(hx, groundY, 72, Math.PI, 0);
          ctx.fill();
        }

        // Green Warp Pipes (decorative background landmarks)
        for (let px = 380; px < goalX - 240; px += 420) {
          if (px + 40 < camX || px > camX + W) continue;
          ctx.fillStyle = "#16a34a";
          ctx.fillRect(px - camX, groundY - 40, 32, 40);
          ctx.fillStyle = "#22c55e";
          ctx.fillRect(px - camX - 3, groundY - 48, 38, 12);
          ctx.strokeStyle = "#052e16";
          ctx.lineWidth = 2;
          ctx.strokeRect(px - camX, groundY - 40, 32, 40);
          ctx.strokeRect(px - camX - 3, groundY - 48, 38, 12);
        }

        // Textured Brick Ground
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(0, groundY, W, 10);
        ctx.fillStyle = "#92400e";
        ctx.fillRect(0, groundY + 10, W, H - groundY);
        ctx.strokeStyle = "#451a03";
        ctx.lineWidth = 2;
        for (let gx = -((camX) % 28); gx < W + 28; gx += 28) {
          ctx.strokeRect(gx, groundY + 10, 28, 22);
          ctx.strokeRect(gx + 14, groundY + 32, 28, 22);
        }

        // End Castle & Flagpole
        const castleX = goalX + 36 - camX;
        ctx.fillStyle = "#64748b";
        ctx.fillRect(castleX, groundY - 76, 68, 76);
        ctx.fillStyle = "#94a3b8";
        for (let c = 0; c < 4; c++) ctx.fillRect(castleX + c * 18, groundY - 88, 12, 12);
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(castleX + 24, groundY - 36, 20, 36);

        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(goalX - camX, groundY - 124, 5, 124);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(goalX - camX + 5, groundY - 120, 26, 16);

        // Textured ? & Masonry Brick Blocks
        for (const b of blocks) {
          if (b.x + b.w < camX || b.x > camX + W) continue;
          if (b.kind === "?" && !b.used) {
            S?.draw(ctx, "q_block", b.x - camX, b.y, false, animTick, b.w, b.h);
          } else if (b.used) {
            ctx.fillStyle = "#475569";
            ctx.fillRect(b.x - camX, b.y, b.w, b.h);
            ctx.strokeStyle = "#0f172a";
            ctx.strokeRect(b.x - camX, b.y, b.w, b.h);
          } else {
            S?.draw(ctx, "brick_tile", b.x - camX, b.y, false, 0, b.w, b.h);
          }
        }

        // Goomba Enemies
        for (const en of enemies) {
          if (!en.alive) continue;
          S?.draw(ctx, "goomba", en.x - camX - 2, en.y - 2, en.vx > 0, animTick, 26, 24);
        }

        // Caped Jumper Sprite
        if (player.invuln <= 0 || Math.floor(player.invuln * 16) % 2 === 0) {
          const spr = !player.grounded ? "jumper_jump" : "jumper_run";
          S?.draw(ctx, spr, player.x - camX - 3, player.y - 2, player.vx < 0, player.vx !== 0 ? animTick : 0, 28, player.h + 2);
        }
        fx.draw(camX);
        draw16BitHud();
      }
    };
  }

  /* --------------------------------------------------------------------------
   * GAME 7: SKY STRIKER 1945 (VERTICAL FIGHTER JET SHOOTER)
   * ------------------------------------------------------------------------ */
  function makeSkyStrikerGame(stage) {
    const fx = makeFxSystem();
    const jet = { x: W / 2 - 14, y: H - 56, w: 28, h: 28, power: 1, bombs: 2, cd: 0, invuln: 0 };
    const bullets = [];
    const eBullets = [];
    const enemies = [];
    const pickups = [];

    let waveLeft = 14 + stage * 5;
    let spawnCd = 0.5;
    const boss = { active: false, x: W / 2 - 55, y: -90, w: 110, h: 68, hp: 36 + stage * 12, maxHp: 36 + stage * 12, cd: 1.0, dir: 1 };

    function hurt() {
      if (jet.invuln > 0) return;
      appState.lives--;
      jet.invuln = 1.5;
      jet.power = Math.max(1, jet.power - 1);
      audio.sfx("hit");
      fx.burst(jet.x + 14, jet.y + 14, "#ef4444", 12);
      updateHudDom();
      if (appState.lives <= 0) triggerGameOver();
    }

    return {
      update(dt) {
        if (jet.invuln > 0) jet.invuln -= dt;
        if (jet.cd > 0) jet.cd -= dt;

        const spd = input.a ? 250 : 195;
        if (input.left) jet.x -= spd * dt;
        if (input.right) jet.x += spd * dt;
        if (input.up) jet.y -= spd * dt;
        if (input.down) jet.y += spd * dt;
        jet.x = clamp(jet.x, 12, W - 40);
        jet.y = clamp(jet.y, 40, H - 38);

        if (input.b && jet.cd <= 0) {
          jet.cd = 0.13;
          audio.sfx("shoot");
          if (jet.power >= 3) {
            bullets.push({ x: jet.x + 14, y: jet.y, vx: 0, vy: -440 });
            bullets.push({ x: jet.x + 4, y: jet.y + 4, vx: -85, vy: -420 });
            bullets.push({ x: jet.x + 24, y: jet.y + 4, vx: 85, vy: -420 });
          } else if (jet.power === 2) {
            bullets.push({ x: jet.x + 6, y: jet.y, vx: 0, vy: -430 });
            bullets.push({ x: jet.x + 22, y: jet.y, vx: 0, vy: -430 });
          } else {
            bullets.push({ x: jet.x + 14, y: jet.y, vx: 0, vy: -420 });
          }
        }

        if (input.just("c") && jet.bombs > 0) {
          jet.bombs--;
          eBullets.length = 0;
          audio.sfx("explosion");
          fx.burst(W / 2, H / 2, "#fbbf24", 30, 260);
          for (let i = enemies.length - 1; i >= 0; i--) {
            enemies[i].hp -= 4;
            if (enemies[i].hp <= 0) {
              appState.score += 100;
              enemies.splice(i, 1);
            }
          }
          if (boss.active) boss.hp -= 6;
          updateHudDom();
        }

        if (waveLeft > 0) {
          spawnCd -= dt;
          if (spawnCd <= 0) {
            spawnCd = Math.max(0.45, 1.0 - stage * 0.08);
            waveLeft--;
            enemies.push({ x: 30 + Math.random() * (W - 60), y: -28, w: 26, h: 24, vy: 85 + stage * 10, hp: 2, cd: 0.9 });
          }
        } else if (enemies.length === 0 && !boss.active) {
          boss.active = true;
          showBanner("⚠️ BATTLESHIP BOSS!", 2.0);
        }

        for (let i = enemies.length - 1; i >= 0; i--) {
          const en = enemies[i];
          en.y += en.vy * dt;
          en.cd -= dt;
          if (en.cd <= 0) {
            en.cd = 1.5;
            eBullets.push({ x: en.x + 13, y: en.y + 24, vx: 0, vy: 185 });
          }
          if (aabb(jet, en)) hurt();
          if (en.y > H + 30) enemies.splice(i, 1);
        }

        if (boss.active) {
          boss.y = Math.min(36, boss.y + 45 * dt);
          boss.x += boss.dir * 70 * dt;
          if (boss.x < 20 || boss.x + boss.w > W - 20) boss.dir *= -1;
          boss.cd -= dt;
          if (boss.cd <= 0) {
            boss.cd = 0.75;
            [-75, 0, 75].forEach((vx) => eBullets.push({ x: boss.x + boss.w / 2, y: boss.y + boss.h, vx, vy: 190 }));
          }
        }

        for (const p of pickups) {
          p.y += 75 * dt;
          if (aabb(jet, p)) {
            p.taken = true;
            jet.power = Math.min(3, jet.power + 1);
            appState.weaponLabel = `LV${jet.power}`;
            audio.sfx("powerup");
            fx.popText(jet.x, jet.y, "POWER UP!", "#00f0ff");
            updateHudDom();
          }
        }

        for (let i = bullets.length - 1; i >= 0; i--) {
          const b = bullets[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.y < -10) {
            bullets.splice(i, 1);
            continue;
          }
          let hit = false;
          for (let j = enemies.length - 1; j >= 0; j--) {
            const en = enemies[j];
            if (b.x > en.x && b.x < en.x + en.w && b.y > en.y && b.y < en.y + en.h) {
              en.hp--;
              hit = true;
              if (en.hp <= 0) {
                appState.score += 100;
                audio.sfx("explosion");
                fx.burst(en.x + 13, en.y + 12, "#f97316", 10);
                if (Math.random() < 0.22) pickups.push({ x: en.x, y: en.y, w: 18, h: 18, taken: false });
                enemies.splice(j, 1);
                updateHudDom();
              }
              break;
            }
          }
          if (!hit && boss.active && b.x > boss.x && b.x < boss.x + boss.w && b.y > boss.y && b.y < boss.y + boss.h) {
            boss.hp--;
            hit = true;
            fx.burst(b.x, b.y, "#00f0ff", 4);
            if (boss.hp <= 0) {
              appState.score += 1200;
              updateHudDom();
              triggerStageClear();
              return;
            }
          }
          if (hit) bullets.splice(i, 1);
        }

        for (let i = eBullets.length - 1; i >= 0; i--) {
          const eb = eBullets[i];
          eb.x += eb.vx * dt;
          eb.y += eb.vy * dt;
          if (eb.y > H + 10) {
            eBullets.splice(i, 1);
            continue;
          }
          if (eb.x > jet.x + 4 && eb.x < jet.x + jet.w - 4 && eb.y > jet.y + 4 && eb.y < jet.y + jet.h - 4) {
            eBullets.splice(i, 1);
            hurt();
          }
        }
        fx.update(dt);
      },

      draw() {
        const S = window.RetroSprites;
        const animTick = Math.floor(appState.elapsedSec * 18);

        // Deep Ocean + Scrolling Waves + Tropical Islands
        ctx.fillStyle = "#0369a1";
        ctx.fillRect(0, 0, W, H);

        // Tropical islands (0.35x scroll)
        for (let i = 0; i < 3; i++) {
          const ix = ((i * 190 + 40) % (W - 60));
          const iy = ((i * 140 + appState.elapsedSec * 45) % (H + 90)) - 60;
          ctx.fillStyle = "#fde68a";
          ctx.beginPath();
          ctx.ellipse(ix, iy, 36, 22, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#16a34a";
          ctx.beginPath();
          ctx.ellipse(ix, iy - 3, 24, 14, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        // Animated ocean whitecaps
        ctx.fillStyle = "rgba(255,255,255,0.18)";
        for (let i = 0; i < 16; i++) {
          const y = ((i * 28 + appState.elapsedSec * 110) % H);
          ctx.fillRect((i * 67) % W, y, 22, 2);
        }

        for (const p of pickups) {
          if (p.taken) continue;
          S?.draw(ctx, "capsule_s", p.x, p.y, false, 0, 22, 14);
        }

        for (const en of enemies) {
          S?.draw(ctx, "enemy_plane", en.x - 2, en.y - 2, false, animTick, 30, 26);
        }

        if (boss.active) {
          S?.draw(ctx, "battleship_boss", boss.x, boss.y, false, 0, boss.w, boss.h);
        }

        if (jet.invuln <= 0 || Math.floor(jet.invuln * 16) % 2 === 0) {
          S?.draw(ctx, "p38_jet", jet.x - 2, jet.y - 2, false, animTick, 32, 30);
          if (jet.power >= 3) {
            // Wingman drones
            S?.draw(ctx, "p38_jet", jet.x - 18, jet.y + 10, false, animTick, 16, 15);
            S?.draw(ctx, "p38_jet", jet.x + 30, jet.y + 10, false, animTick, 16, 15);
          }
        }

        ctx.fillStyle = "#fde047";
        for (const b of bullets) ctx.fillRect(b.x - 2, b.y - 6, 4, 11);
        ctx.fillStyle = "#fb7185";
        for (const eb of eBullets) {
          ctx.beginPath();
          ctx.arc(eb.x, eb.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        fx.draw(0);
        draw16BitHud(boss, "BATTLESHIP");
      }
    };
  }

  /* --------------------------------------------------------------------------
   * GAME 8: KUNG-FU MASTER
   * ------------------------------------------------------------------------ */
  function makeKungFuGame(stage) {
    const fx = makeFxSystem();
    const floorY = 300;
    const player = { x: W / 2 - 12, y: floorY - 46, dir: 1, vy: 0, grounded: true, atk: 0, atkType: "", hp: 6, maxHp: 6, invuln: 0 };
    const enemies = [];
    let leftToSpawn = 12 + stage * 4;
    let spawnCd = 0.6;

    function strike(type) {
      if (player.atk > 0) return;
      player.atkType = type;
      player.atk = 0.24;
      audio.sfx("punch");

      const reach = type === "spin" ? 64 : 48;
      for (let i = enemies.length - 1; i >= 0; i--) {
        const en = enemies[i];
        const dx = en.x - player.x;
        const hit = type === "spin" ? Math.abs(dx) < reach : dx * player.dir > -8 && dx * player.dir < reach;
        if (hit) {
          en.hp -= type === "kick" || !player.grounded ? 2 : 1;
          en.x += (dx >= 0 ? 1 : -1) * 22;
          fx.burst(en.x + 10, en.y + 18, "#fbbf24", 8);
          if (en.hp <= 0) {
            appState.score += en.boss ? 500 : 120;
            audio.sfx("explosion");
            fx.popText(en.x, en.y, en.boss ? "MASTER KO!" : "HI-YA!", "#f97316");
            enemies.splice(i, 1);
            updateHudDom();
          }
        }
      }
    }

    return {
      update(dt) {
        if (player.invuln > 0) player.invuln -= dt;
        if (player.atk > 0) player.atk -= dt;

        const spd = 165;
        if (input.left) {
          player.x -= spd * dt;
          player.dir = -1;
        }
        if (input.right) {
          player.x += spd * dt;
          player.dir = 1;
        }
        player.x = clamp(player.x, 20, W - 44);

        if (input.just("a") && player.grounded) {
          player.vy = -380;
          player.grounded = false;
          audio.sfx("jump");
        }
        player.vy += 960 * dt;
        player.y += player.vy * dt;
        if (player.y >= floorY - 46) {
          player.y = floorY - 46;
          player.vy = 0;
          player.grounded = true;
        }

        if (input.just("b")) strike(input.down ? "kick" : "punch");
        if (input.just("c")) strike("spin");

        if (leftToSpawn > 0) {
          spawnCd -= dt;
          if (spawnCd <= 0) {
            spawnCd = Math.max(0.65, 1.35 - stage * 0.1);
            leftToSpawn--;
            const fromLeft = Math.random() < 0.5;
            const isBoss = leftToSpawn === 0;
            enemies.push({
              x: fromLeft ? -24 : W + 24,
              y: floorY - 46,
              hp: isBoss ? 6 + stage * 2 : 2,
              boss: isBoss,
              spd: isBoss ? 85 : 95 + stage * 8,
              cd: 0.7
            });
            if (isBoss) showBanner("⚠️ DOJO MASTER!", 1.8);
          }
        } else if (enemies.length === 0) {
          triggerStageClear();
          return;
        }

        for (const en of enemies) {
          const dx = player.x - en.x;
          if (Math.abs(dx) > 26) {
            en.x += Math.sign(dx) * en.spd * dt;
          } else {
            en.cd -= dt;
            if (en.cd <= 0 && player.invuln <= 0 && player.grounded) {
              en.cd = 0.9;
              player.hp--;
              player.invuln = 0.85;
              audio.sfx("hit");
              if (player.hp <= 0) {
                appState.lives--;
                updateHudDom();
                if (appState.lives <= 0) triggerGameOver();
                else player.hp = player.maxHp;
              }
            }
          }
        }
        fx.update(dt);
      },

      draw() {
        const S = window.RetroSprites;
        const animTick = Math.floor(appState.elapsedSec * 9);

        // Wooden Dojo Interior + Pillars + Glowing Red Lanterns
        const wall = ctx.createLinearGradient(0, 0, 0, floorY);
        wall.addColorStop(0, "#291102");
        wall.addColorStop(1, "#451a03");
        ctx.fillStyle = wall;
        ctx.fillRect(0, 0, W, floorY);

        // Shoji screen panels
        ctx.fillStyle = "rgba(254, 240, 138, 0.08)";
        for (let x = 20; x < W; x += 110) {
          ctx.fillRect(x, 55, 70, 175);
        }

        // Carved wooden pillars & glowing lanterns
        for (let x = 40; x < W; x += 110) {
          ctx.fillStyle = "#78350f";
          ctx.fillRect(x, 12, 18, floorY - 12);
          ctx.fillStyle = "#b45309";
          ctx.fillRect(x + 3, 12, 5, floorY - 12);
          // Lantern
          const sway = Math.sin(appState.elapsedSec * 3 + x) * 2;
          ctx.fillStyle = "#ef4444";
          ctx.beginPath();
          ctx.ellipse(x + 54 + sway, 46, 12, 16, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fde047";
          ctx.fillRect(x + 48 + sway, 42, 12, 8);
        }

        // Tatami floor planks
        ctx.fillStyle = "#b45309";
        ctx.fillRect(0, floorY, W, H - floorY);
        ctx.fillStyle = "#92400e";
        ctx.fillRect(0, floorY, W, 4);

        // HP bar
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(10, 28, 110, 10);
        ctx.fillStyle = "#f97316";
        ctx.fillRect(12, 30, 106 * (player.hp / player.maxHp), 6);

        for (const en of enemies) {
          if (en.boss) {
            S?.draw(ctx, "kf_boss", en.x - 6, en.y - 4, en.x > player.x, 0, 38, 50);
          } else {
            S?.draw(ctx, "kf_knife", en.x - 4, en.y, en.x > player.x, animTick, 32, 46);
          }
        }

        const crouch = input.down && player.grounded;
        const ph = crouch ? 32 : 46;
        const py = crouch ? floorY - 32 : player.y;
        const spr = player.atk > 0 || !player.grounded ? "kf_kick" : "kf_hero";
        S?.draw(ctx, spr, player.x - 6, py, player.dir < 0, input.left || input.right ? animTick : 0, 38, ph);
        fx.draw(0);
        draw16BitHud();
      }
    };
  }

  /* --------------------------------------------------------------------------
   * GAME 9: RETRO BRICK SMASH (ARKANOID)
   * ------------------------------------------------------------------------ */
  function makeBrickSmashGame(stage) {
    const fx = makeFxSystem();
    const paddle = { x: W / 2 - 44, y: H - 28, w: 88, h: 12, laser: false, laserCd: 0 };
    const balls = [{ x: W / 2, y: H - 40, vx: 155, vy: -215, r: 6, stuck: true }];
    const lasers = [];
    const caps = [];
    const bricks = [];

    const rows = Math.min(7, 4 + stage);
    const cols = 10;
    const gridStartX = Math.max(16, Math.round((W - cols * 43.5) / 2));
    const colors = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#06b6d4", "#8b5cf6", "#ec4899"];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        bricks.push({
          x: gridStartX + c * 43.5,
          y: 42 + r * 20,
          w: 40,
          h: 15,
          color: colors[r % colors.length],
          hp: r === 0 ? 2 : 1,
          maxHp: r === 0 ? 2 : 1,
          alive: true
        });
      }
    }

    return {
      update(dt) {
        if (paddle.laserCd > 0) paddle.laserCd -= dt;
        const spd = input.c ? 380 : 280;
        if (input.left) paddle.x -= spd * dt;
        if (input.right) paddle.x += spd * dt;
        paddle.x = clamp(paddle.x, 8, W - paddle.w - 8);

        if ((input.just("a") || input.just("b")) && balls.some((b) => b.stuck)) {
          for (const b of balls) b.stuck = false;
          audio.sfx("jump");
        }

        if (paddle.laser && input.b && paddle.laserCd <= 0) {
          paddle.laserCd = 0.25;
          lasers.push({ x: paddle.x + 8, y: paddle.y });
          lasers.push({ x: paddle.x + paddle.w - 8, y: paddle.y });
          audio.sfx("shoot");
        }

        for (let i = lasers.length - 1; i >= 0; i--) {
          const l = lasers[i];
          l.y -= 380 * dt;
          if (l.y < 0) {
            lasers.splice(i, 1);
            continue;
          }
          for (const br of bricks) {
            if (br.alive && l.x > br.x && l.x < br.x + br.w && l.y > br.y && l.y < br.y + br.h) {
              br.alive = false;
              lasers.splice(i, 1);
              appState.score += 50;
              audio.sfx("brick");
              fx.burst(br.x + 20, br.y + 7, br.color, 8);
              updateHudDom();
              break;
            }
          }
        }

        for (let i = caps.length - 1; i >= 0; i--) {
          const cap = caps[i];
          cap.y += 110 * dt;
          if (aabb(cap, paddle)) {
            audio.sfx("powerup");
            if (cap.type === "M" && balls.length < 5) {
              const src = balls[0];
              balls.push({ x: src.x, y: src.y, vx: -src.vx, vy: -Math.abs(src.vy), r: 6, stuck: false });
            } else if (cap.type === "W") {
              paddle.w = 124;
            } else if (cap.type === "L") {
              paddle.laser = true;
              appState.weaponLabel = "LASER";
            }
            fx.popText(paddle.x + paddle.w / 2, paddle.y - 10, `POWER [${cap.type}]`, "#00f0ff");
            caps.splice(i, 1);
            updateHudDom();
          } else if (cap.y > H) {
            caps.splice(i, 1);
          }
        }

        for (let i = balls.length - 1; i >= 0; i--) {
          const b = balls[i];
          if (b.stuck) {
            b.x = paddle.x + paddle.w / 2;
            b.y = paddle.y - b.r - 1;
            continue;
          }
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx); }
          if (b.x + b.r > W) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
          if (b.y - b.r < 0) { b.y = b.r; b.vy = Math.abs(b.vy); }

          if (b.vy > 0 && b.x > paddle.x && b.x < paddle.x + paddle.w && b.y + b.r >= paddle.y && b.y - b.r < paddle.y + paddle.h) {
            const hit = (b.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
            b.vx = hit * 240;
            b.vy = -Math.abs(b.vy);
            audio.sfx("brick");
          }

          for (const br of bricks) {
            if (br.alive && b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
              br.hp--;
              b.vy = -b.vy;
              if (br.hp <= 0) {
                br.alive = false;
                appState.score += 50;
                fx.burst(br.x + 20, br.y + 7, br.color, 10);
                if (Math.random() < 0.22) {
                  const types = ["M", "W", "L"];
                  caps.push({ x: br.x + 12, y: br.y, w: 20, h: 12, type: types[Math.floor(Math.random() * 3)] });
                }
              } else {
                fx.burst(br.x + 20, br.y + 7, "#fff", 5);
              }
              audio.sfx("brick");
              updateHudDom();
              break;
            }
          }

          if (b.y > H + 15) balls.splice(i, 1);
        }

        if (balls.length === 0) {
          appState.lives--;
          audio.sfx("hit");
          updateHudDom();
          if (appState.lives <= 0) {
            triggerGameOver();
            return;
          }
          balls.push({ x: paddle.x + paddle.w / 2, y: paddle.y - 8, vx: 155, vy: -215, r: 6, stuck: true });
        }

        if (bricks.every((br) => !br.alive)) {
          appState.score += 400;
          updateHudDom();
          triggerStageClear();
        }
        fx.update(dt);
      },

      draw() {
        ctx.fillStyle = "#060b19";
        ctx.fillRect(0, 0, W, H);

        // Metallic arcade frame border with rivets
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 6;
        ctx.strokeRect(3, 3, W - 6, H - 6);
        ctx.strokeStyle = "#00f0ff";
        ctx.lineWidth = 1;
        ctx.strokeRect(7, 7, W - 14, H - 14);

        // 3D beveled glossy bricks with crack state
        for (const br of bricks) {
          if (!br.alive) continue;
          ctx.fillStyle = br.color;
          ctx.fillRect(br.x, br.y, br.w, br.h);
          ctx.fillStyle = "rgba(255,255,255,0.42)";
          ctx.fillRect(br.x, br.y, br.w, 3);
          ctx.fillRect(br.x, br.y, 3, br.h);
          ctx.fillStyle = "rgba(0,0,0,0.38)";
          ctx.fillRect(br.x, br.y + br.h - 3, br.w, 3);
          ctx.fillRect(br.x + br.w - 3, br.y, 3, br.h);
          if (br.hp < br.maxHp) {
            ctx.strokeStyle = "#0f172a";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(br.x + 10, br.y + 2);
            ctx.lineTo(br.x + 18, br.y + 9);
            ctx.lineTo(br.x + 26, br.y + 5);
            ctx.lineTo(br.x + 32, br.y + 13);
            ctx.stroke();
          }
        }

        // Falling 3D powerup capsules
        for (const cap of caps) {
          ctx.fillStyle = cap.type === "L" ? "#f43f5e" : cap.type === "M" ? "#22c55e" : "#00f0ff";
          ctx.fillRect(cap.x, cap.y, cap.w, cap.h);
          ctx.fillStyle = "rgba(255,255,255,0.45)";
          ctx.fillRect(cap.x + 2, cap.y + 1, cap.w - 4, 3);
          ctx.fillStyle = "#0f172a";
          ctx.font = "bold 10px monospace";
          ctx.textAlign = "center";
          ctx.fillText(cap.type, cap.x + cap.w / 2, cap.y + 10);
        }

        // Chrome laser paddle
        const pGrad = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x, paddle.y + paddle.h);
        pGrad.addColorStop(0, "#f8fafc");
        pGrad.addColorStop(0.5, paddle.laser ? "#f43f5e" : "#38bdf8");
        pGrad.addColorStop(1, "#1e293b");
        ctx.fillStyle = pGrad;
        ctx.fillRect(paddle.x, paddle.y, paddle.w, paddle.h);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(paddle.x, paddle.y, 8, paddle.h);
        ctx.fillRect(paddle.x + paddle.w - 8, paddle.y, 8, paddle.h);

        ctx.fillStyle = "#fde047";
        for (const l of lasers) ctx.fillRect(l.x - 1, l.y - 8, 3, 10);

        // Glowing energy balls + motion trail
        for (const b of balls) {
          if (!b.stuck) {
            ctx.globalAlpha = 0.28;
            ctx.fillStyle = "#00f0ff";
            ctx.beginPath();
            ctx.arc(b.x - b.vx * 0.025, b.y - b.vy * 0.025, b.r * 0.9, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          }
          ctx.fillStyle = "#00f0ff";
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r + 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff";
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r - 1, 0, Math.PI * 2);
          ctx.fill();
        }
        fx.draw(0);
        draw16BitHud();
      }
    };
  }

  /* --------------------------------------------------------------------------
   * GAME 10: RETRO BLOCK STACK (TETROMINO LINE-CLEAR PUZZLE)
   * ------------------------------------------------------------------------ */
  function makeBlockStackGame(stage) {
    const fx = makeFxSystem();
    const COLS = 10;
    const ROWS = 20;
    const CELL = 16;
    const boardY = 20;
    const targetLines = 6 + stage * 2;
    let linesCleared = 0;

    const SHAPES = [
      { m: [[1, 1, 1, 1]], c: "#00f0ff" },
      { m: [[1, 1], [1, 1]], c: "#facc15" },
      { m: [[0, 1, 0], [1, 1, 1]], c: "#a855f7" },
      { m: [[1, 0, 0], [1, 1, 1]], c: "#3b82f6" },
      { m: [[0, 0, 1], [1, 1, 1]], c: "#f97316" },
      { m: [[0, 1, 1], [1, 1, 0]], c: "#22c55e" },
      { m: [[1, 1, 0], [0, 1, 1]], c: "#ef4444" }
    ];

    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    let nextPiece = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    let cur = null;
    let dropTimer = 0;
    let moveRepeat = 0;

    function spawn() {
      const p = nextPiece;
      nextPiece = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      cur = { m: p.m.map((r) => [...r]), c: p.c, x: Math.floor(COLS / 2 - p.m[0].length / 2), y: 0 };
      if (collides(cur.m, cur.x, cur.y)) {
        triggerGameOver();
      }
    }

    function collides(m, ox, oy) {
      for (let r = 0; r < m.length; r++) {
        for (let c = 0; c < m[r].length; c++) {
          if (!m[r][c]) continue;
          const nx = ox + c;
          const ny = oy + r;
          if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
          if (ny >= 0 && grid[ny][nx]) return true;
        }
      }
      return false;
    }

    function rotateMat(m) {
      const rows = m.length;
      const cols = m[0].length;
      const res = Array.from({ length: cols }, () => Array(rows).fill(0));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) res[c][rows - 1 - r] = m[r][c];
      }
      return res;
    }

    function lockPiece() {
      for (let r = 0; r < cur.m.length; r++) {
        for (let c = 0; c < cur.m[r].length; c++) {
          if (cur.m[r][c] && cur.y + r >= 0) {
            grid[cur.y + r][cur.x + c] = cur.c;
          }
        }
      }
      let cleared = 0;
      for (let r = ROWS - 1; r >= 0; r--) {
        if (grid[r].every(Boolean)) {
          grid.splice(r, 1);
          grid.unshift(Array(COLS).fill(null));
          cleared++;
          r++;
        }
      }
      if (cleared > 0) {
        linesCleared += cleared;
        appState.score += cleared * cleared * 100;
        audio.sfx("line");
        const bx = Math.round((W - COLS * CELL) / 2 - 42);
        fx.burst(bx + (COLS * CELL) / 2, boardY + cur.y * CELL, "#00f0ff", 18, 180);
        fx.popText(bx + (COLS * CELL) / 2, boardY + cur.y * CELL, `${cleared} LINE!`, "#fbbf24");
        updateHudDom();
        if (linesCleared >= targetLines) {
          triggerStageClear();
          return;
        }
      } else {
        audio.sfx("brick");
      }
      spawn();
    }

    spawn();

    function drawBevelCell(px, py, size, col) {
      ctx.fillStyle = col;
      ctx.fillRect(px, py, size, size);
      ctx.fillStyle = "rgba(255,255,255,0.42)";
      ctx.fillRect(px, py, size, 3);
      ctx.fillRect(px, py, 3, size);
      ctx.fillStyle = "rgba(0,0,0,0.38)";
      ctx.fillRect(px, py + size - 3, size, 3);
      ctx.fillRect(px + size - 3, py, 3, size);
    }

    return {
      update(dt) {
        fx.update(dt);
        if (!cur) return;
        if (moveRepeat > 0) moveRepeat -= dt;

        if ((input.just("left") || (input.left && moveRepeat <= 0)) && !collides(cur.m, cur.x - 1, cur.y)) {
          cur.x--;
          moveRepeat = 0.11;
        }
        if ((input.just("right") || (input.right && moveRepeat <= 0)) && !collides(cur.m, cur.x + 1, cur.y)) {
          cur.x++;
          moveRepeat = 0.11;
        }
        if (input.just("a") || input.just("up")) {
          const rot = rotateMat(cur.m);
          if (!collides(rot, cur.x, cur.y)) {
            cur.m = rot;
            audio.sfx("shoot");
          }
        }
        if (input.just("b") || input.just("c")) {
          while (!collides(cur.m, cur.x, cur.y + 1)) cur.y++;
          lockPiece();
          return;
        }

        const interval = input.down ? 0.06 : Math.max(0.18, 0.65 - stage * 0.06);
        dropTimer += dt;
        if (dropTimer >= interval) {
          dropTimer = 0;
          if (!collides(cur.m, cur.x, cur.y + 1)) {
            cur.y++;
          } else {
            lockPiece();
          }
        }
      },

      draw() {
        const boardX = Math.round((W - COLS * CELL) / 2 - 42);
        const panelX = boardX + COLS * CELL + 16;

        ctx.fillStyle = "#070b18";
        ctx.fillRect(0, 0, W, H);

        // Grid frame
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(boardX, boardY, COLS * CELL, ROWS * CELL);
        ctx.strokeStyle = "rgba(148, 163, 184, 0.1)";
        ctx.lineWidth = 1;
        for (let r = 1; r < ROWS; r++) {
          ctx.beginPath();
          ctx.moveTo(boardX, boardY + r * CELL);
          ctx.lineTo(boardX + COLS * CELL, boardY + r * CELL);
          ctx.stroke();
        }
        ctx.strokeStyle = "#00f0ff";
        ctx.lineWidth = 2;
        ctx.strokeRect(boardX - 1, boardY - 1, COLS * CELL + 2, ROWS * CELL + 2);

        for (let r = 0; r < ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (grid[r][c]) {
              drawBevelCell(boardX + c * CELL + 1, boardY + r * CELL + 1, CELL - 2, grid[r][c]);
            }
          }
        }

        if (cur) {
          // Ghost landing preview
          let gy = cur.y;
          while (!collides(cur.m, cur.x, gy + 1)) gy++;
          ctx.globalAlpha = 0.28;
          for (let r = 0; r < cur.m.length; r++) {
            for (let c = 0; c < cur.m[r].length; c++) {
              if (cur.m[r][c]) {
                ctx.strokeStyle = cur.c;
                ctx.strokeRect(boardX + (cur.x + c) * CELL + 2, boardY + (gy + r) * CELL + 2, CELL - 4, CELL - 4);
              }
            }
          }
          ctx.globalAlpha = 1;

          for (let r = 0; r < cur.m.length; r++) {
            for (let c = 0; c < cur.m[r].length; c++) {
              if (cur.m[r][c]) drawBevelCell(boardX + (cur.x + c) * CELL + 1, boardY + (cur.y + r) * CELL + 1, CELL - 2, cur.c);
            }
          }
        }

        // Framed Next & Lines panel
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(panelX, 24, 84, 78);
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(panelX, 24, 84, 78);

        ctx.fillStyle = "#94a3b8";
        ctx.font = "bold 11px monospace";
        ctx.textAlign = "left";
        ctx.fillText("NEXT", panelX + 10, 40);
        for (let r = 0; r < nextPiece.m.length; r++) {
          for (let c = 0; c < nextPiece.m[r].length; c++) {
            if (nextPiece.m[r][c]) drawBevelCell(panelX + 12 + c * 14, 50 + r * 14, 12, nextPiece.c);
          }
        }
        ctx.fillStyle = "#fbbf24";
        ctx.fillText("LINES", panelX + 10, 126);
        ctx.font = "bold 16px monospace";
        ctx.fillText(`${linesCleared}/${targetLines}`, panelX + 10, 146);
        fx.draw(0);
        draw16BitHud();
      }
    };
  }

  /* ============================================================================
   * 8. MAIN LOOP & UI WIRE-UP
   * ========================================================================== */
  let lastTs = 0;
  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - (lastTs || ts)) / 1000));
    lastTs = ts;

    if (appState.bannerTimer > 0) {
      appState.bannerTimer -= dt;
      if (appState.bannerTimer <= 0) dom.hudBanner.classList.add("hidden");
    }

    if (appState.running && !appState.paused && appState.engine) {
      if (appState.hasMadeFirstMove) {
        appState.elapsedSec += dt;
        dom.hudTimer.textContent = formatTime(appState.elapsedSec);
      }
      appState.engine.update(dt);
      appState.engine.draw();
    } else if (appState.engine) {
      appState.engine.draw();
    }

    input.snapshotPrev();
    requestAnimationFrame(frame);
  }

  // Modal & HUD button handlers
  dom.btnOpenHub.addEventListener("click", openHub);
  dom.btnStartSwitch.addEventListener("click", openHub);
  dom.btnWinHub.addEventListener("click", openHub);
  dom.btnGoHub.addEventListener("click", openHub);
  dom.btnCloseHub.addEventListener("click", () => {
    dom.hubModal.classList.add("hidden");
    if (appState.running) {
      appState.paused = false;
      const meta = GAME_MAP[appState.gameId];
      if (meta) audio.startBgm(meta.bgmTempo);
    }
  });

  dom.btnStartPlay.addEventListener("click", () => {
    audio.ensure();
    haptic("impact", "medium");
    startStage(1);
  });

  dom.btnNextStage.addEventListener("click", () => {
    haptic("impact", "light");
    showTransitionAd(() => startStage(appState.stage + 1));
  });

  dom.btnPlayAgain.addEventListener("click", () => {
    haptic("impact", "light");
    appState.score = 0;
    showTransitionAd(() => startStage(1));
  });

  dom.btnMute.addEventListener("click", () => {
    const muted = audio.toggleMute();
    dom.btnMute.textContent = muted ? "🔇" : "🔊";
    dom.btnMute.setAttribute("aria-pressed", muted ? "true" : "false");
  });
  dom.btnMute.textContent = audio.muted ? "🔇" : "🔊";

  // Boot from ?game=<id>
  function boot() {
    syncCoinsListener();
    let qGame = null;
    try {
      qGame = new URLSearchParams(window.location.search).get("game");
    } catch (_) {}

    if (qGame && GAME_MAP[qGame]) {
      selectCartridge(qGame, false);
    } else {
      renderHub();
      dom.hubModal.classList.remove("hidden");
      updateHudDom();
    }
    requestAnimationFrame(frame);
  }

  boot();
})();
