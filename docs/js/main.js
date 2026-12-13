"use strict";
const I18N = {
  ar: {
    skip: "تخطَّ إلى اللعبة",
    characters: "الشخصيات",
    sounds: "الأصوات",
    settings: "الإعدادات",
    hint: "انقر على الشخصية للمضغ",
    disclaimer: "للتسلية والاسترخاء — ليست علاجًا طبيًا.",
    licenses: "التراخيص",
    volume: "مستوى الصوت",
    soundOn: "الصوت",
    vibration: "الاهتزاز",
    reset: "حذف التقدم",
    locked: (n) => `مقفل — باقي ${n} نقرة`,
    selected: "مُحدد حاليًا",
    choose: "اضغط للاختيار",
    unlocked: "فتحت عنصرًا جديدًا!",
    confirmReset: "سيتم حذف كل التقدم! هل أنت متأكد؟",
    high: "الأعلى",
  },
  en: {
    skip: "Skip to game",
    characters: "Characters",
    sounds: "Sounds",
    settings: "Settings",
    hint: "Tap the character to chew",
    disclaimer: "For fun and relaxation — not medical treatment.",
    licenses: "Licenses",
    volume: "Volume",
    soundOn: "Sound",
    vibration: "Vibration",
    reset: "Delete progress",
    locked: (n) => `Locked — ${n} clicks to go`,
    selected: "Currently selected",
    choose: "Tap to select",
    unlocked: "New item unlocked!",
    confirmReset: "Delete all progress? Are you sure?",
    high: "HIGH",
  },
};
const KEY = "chew_therapy_save_v2";
function defaults() {
  return {
    schema: 2,
    score: 0,
    highScore: 0,
    totalClicks: 0,
    selectedChar: "round",
    selectedSound: "soft",
    volume: 0.7,
    muted: false,
    vibrate: true,
    lang: "ar",
    unlockedChars: ["round"],
    unlockedSounds: ["soft"],
  };
}
function validate(raw) {
  const s = defaults();
  if (!raw || typeof raw !== "object") return s;
  const num = (v, d) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : d);
  s.highScore = num(raw.highScore, 0);
  s.totalClicks = num(raw.totalClicks, 0);
  s.volume = Number.isFinite(raw.volume) ? Math.max(0, Math.min(1, raw.volume)) : 0.7;
  s.muted = !!raw.muted;
  s.vibrate = raw.vibrate !== false;
  s.lang = raw.lang === "en" ? "en" : "ar";
  const chars = new Set(window.CHEW_DATA.characters.map((c) => c.id));
  const sounds = new Set(window.CHEW_DATA.sounds.map((c) => c.id));
  s.unlockedChars = Array.isArray(raw.unlockedChars)
    ? [...new Set(raw.unlockedChars.filter((id) => chars.has(id)))]
    : ["round"];
  s.unlockedSounds = Array.isArray(raw.unlockedSounds)
    ? [...new Set(raw.unlockedSounds.filter((id) => sounds.has(id)))]
    : ["soft"];
  if (!s.unlockedChars.includes("round")) s.unlockedChars.push("round");
  if (!s.unlockedSounds.includes("soft")) s.unlockedSounds.push("soft");
  s.selectedChar = s.unlockedChars.includes(raw.selectedChar) ? raw.selectedChar : "round";
  s.selectedSound = s.unlockedSounds.includes(raw.selectedSound) ? raw.selectedSound : "soft";
  return s;
}
function faceSVG(hue) {
  const ns = "http://www.w3.org/2000/svg",
    svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 200 200");
  svg.setAttribute("aria-hidden", "true");
  const mk = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    svg.appendChild(el);
    return el;
  };
  mk("circle", {
    cx: 100,
    cy: 100,
    r: 88,
    fill: `hsl(${hue} 80% 72%)`,
    stroke: `hsl(${hue} 60% 40%)`,
    "stroke-width": 5,
  });
  mk("circle", { cx: 68, cy: 82, r: 10, fill: "#1a1a2e" });
  mk("circle", { cx: 132, cy: 82, r: 10, fill: "#1a1a2e" });
  mk("ellipse", { id: "mouth", cx: 100, cy: 132, rx: 34, ry: 18, fill: "#7a2e2e" });
  mk("rect", { x: 72, y: 118, width: 56, height: 12, rx: 5, fill: "#fff" });
  return svg;
}
class Game {
  constructor() {
    this.audio = new AudioEngine();
    this.state = defaults();
    try {
      this.state = validate(JSON.parse(localStorage.getItem(KEY) || "null"));
    } catch (e) {
      console.warn("Save reset", e);
    }
    this.audio.setVolume(this.state.volume);
    this.audio.setMuted(this.state.muted);
    this.el = {};
    [
      "score",
      "high-score",
      "char-list",
      "sound-list",
      "volume-slider",
      "mute-toggle",
      "vibrate-toggle",
      "reset-btn",
      "chew-btn",
      "character-face",
      "unlock-msg",
      "btn-lang",
    ].forEach((id) => (this.el[id] = document.getElementById(id)));
    this.panels = {
      characters: document.getElementById("panel-characters"),
      sounds: document.getElementById("panel-sounds"),
      settings: document.getElementById("panel-settings"),
    };
    this.bind();
    this.applyLang();
    this.render();
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.register("sw.js").catch((e) => console.warn("SW", e));
  }
  t() {
    return I18N[this.state.lang];
  }
  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn("Save failed", e);
    }
  }
  applyLang() {
    const ar = this.state.lang === "ar";
    document.documentElement.lang = this.state.lang;
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const v = this.t()[el.dataset.i18n];
      if (typeof v === "string") el.textContent = v;
    });
    document
      .querySelectorAll("[data-i18n-aria]")
      .forEach((el) => el.setAttribute("aria-label", this.t()[el.dataset.i18nAria]));
    this.el["btn-lang"].textContent = ar ? "EN" : "عربي";
    this.renderLists();
    this.renderScore();
  }
  bind() {
    this.el["chew-btn"].addEventListener("click", () => this.chew());
    this.el["btn-lang"].addEventListener("click", () => {
      this.state.lang = this.state.lang === "ar" ? "en" : "ar";
      this.save();
      this.applyLang();
    });
    for (const name of Object.keys(this.panels)) {
      document
        .getElementById("btn-" + name)
        .addEventListener("click", (ev) => this.togglePanel(name, ev.currentTarget));
    }
    document
      .querySelectorAll("[data-close]")
      .forEach((b) => b.addEventListener("click", () => this.closePanels(true)));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.closePanels(true);
    });
    document.addEventListener("click", (e) => {
      if (
        !e.target.closest(".panel") &&
        !e.target.closest(".menu-btn") &&
        !e.target.closest("#chew-btn")
      )
        this.closePanels(false);
    });
    this.el["volume-slider"].addEventListener("input", (e) => {
      this.state.volume = e.target.value / 100;
      this.audio.setVolume(this.state.volume);
      this.save();
    });
    this.el["mute-toggle"].addEventListener("change", (e) => {
      this.state.muted = !e.target.checked;
      this.audio.setMuted(this.state.muted);
      this.save();
    });
    this.el["vibrate-toggle"].addEventListener("change", (e) => {
      this.state.vibrate = e.target.checked;
      this.save();
    });
    this.el["reset-btn"].addEventListener("click", () => {
      if (confirm(this.t().confirmReset)) {
        localStorage.removeItem(KEY);
        location.reload();
      }
    });
  }
  togglePanel(name, btn) {
    const wasHidden = this.panels[name].classList.contains("hidden");
    this.closePanels(false);
    if (wasHidden) {
      this.panels[name].classList.remove("hidden");
      btn.setAttribute("aria-expanded", "true");
      this.lastBtn = btn;
    }
  }
  closePanels(refocus) {
    Object.values(this.panels).forEach((p) => p.classList.add("hidden"));
    document
      .querySelectorAll(".menu-btn[aria-expanded]")
      .forEach((b) => b.setAttribute("aria-expanded", "false"));
    if (refocus && this.lastBtn) this.lastBtn.focus();
  }
  chew() {
    this.state.score++;
    this.state.totalClicks++;
    this.state.highScore = Math.max(this.state.highScore, this.state.score);
    const sound = window.CHEW_DATA.sounds.find((s) => s.id === this.state.selectedSound);
    this.audio.play(sound ? sound.kind : "soft");
    if (this.state.vibrate && navigator.vibrate) navigator.vibrate(15);
    const face = this.el["character-face"];
    face.classList.remove("chewing");
    void face.offsetWidth;
    face.classList.add("chewing");
    if (this.checkUnlocks()) {
      this.el["unlock-msg"].textContent = this.t().unlocked;
      this.renderLists();
    }
    this.renderScore();
    this.save();
  }
  checkUnlocks() {
    let fresh = false;
    for (const c of window.CHEW_DATA.characters)
      if (this.state.totalClicks >= c.unlock && !this.state.unlockedChars.includes(c.id)) {
        this.state.unlockedChars.push(c.id);
        fresh = true;
      }
    for (const s of window.CHEW_DATA.sounds)
      if (this.state.totalClicks >= s.unlock && !this.state.unlockedSounds.includes(s.id)) {
        this.state.unlockedSounds.push(s.id);
        fresh = true;
      }
    return fresh;
  }
  renderScore() {
    this.el.score.textContent = this.state.score;
    this.el["high-score"].textContent = `${this.t().high} ${this.state.highScore}`;
  }
  render() {
    this.el["volume-slider"].value = this.state.volume * 100;
    this.el["mute-toggle"].checked = !this.state.muted;
    this.el["vibrate-toggle"].checked = this.state.vibrate;
    const ch =
      window.CHEW_DATA.characters.find((c) => c.id === this.state.selectedChar) ||
      window.CHEW_DATA.characters[0];
    this.el["character-face"].replaceChildren(faceSVG(ch.hue));
    this.el["chew-btn"].setAttribute("aria-label", ch.name[this.state.lang]);
    this.renderScore();
    this.renderLists();
  }
  card(item, unlocked, active, onPick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "item-card" + (active ? " active" : "") + (unlocked ? "" : " locked");
    b.disabled = !unlocked;
    const name = document.createElement("span");
    name.className = "item-name";
    name.textContent = item.name[this.state.lang] + (unlocked ? "" : " 🔒");
    const desc = document.createElement("span");
    desc.className = "item-desc";
    desc.textContent = !unlocked
      ? this.t().locked(Math.max(0, item.unlock - this.state.totalClicks))
      : active
        ? this.t().selected
        : this.t().choose;
    b.append(name, desc);
    if (!unlocked) {
      const bar = document.createElement("span");
      bar.className = "progress-bar";
      const fill = document.createElement("span");
      fill.className = "progress-fill";
      fill.style.width = Math.min(100, (this.state.totalClicks / item.unlock) * 100) + "%";
      bar.appendChild(fill);
      b.appendChild(bar);
    }
    if (unlocked) b.addEventListener("click", onPick);
    return b;
  }
  renderLists() {
    const cl = this.el["char-list"],
      sl = this.el["sound-list"];
    if (!cl || !sl) return;
    cl.replaceChildren(
      ...window.CHEW_DATA.characters.map((c) =>
        this.card(
          c,
          this.state.unlockedChars.includes(c.id),
          this.state.selectedChar === c.id,
          () => {
            this.state.selectedChar = c.id;
            this.save();
            this.render();
          },
        ),
      ),
    );
    sl.replaceChildren(
      ...window.CHEW_DATA.sounds.map((s) =>
        this.card(
          s,
          this.state.unlockedSounds.includes(s.id),
          this.state.selectedSound === s.id,
          () => {
            this.state.selectedSound = s.id;
            this.save();
            this.renderLists();
            this.audio.play(s.kind);
          },
        ),
      ),
    );
  }
}
document.addEventListener("DOMContentLoaded", () => new Game());
