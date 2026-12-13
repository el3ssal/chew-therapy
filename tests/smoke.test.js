// Smoke tests: data integrity, unlock boundaries, save validation logic mirrors.
const fs = require("fs"),
  assert = require("assert");
const dataSrc = fs.readFileSync("docs/js/data.js", "utf8");
global.window = {};
eval(dataSrc);
const { characters, sounds } = window.CHEW_DATA;
assert(characters.length >= 5 && sounds.length >= 5);
assert.strictEqual(new Set(characters.map((c) => c.id)).size, characters.length);
for (const c of characters) {
  assert(c.name.ar && c.name.en);
  assert(c.unlock >= 0);
}
const unlockAt = (items, clicks) => items.filter((i) => clicks >= i.unlock).map((i) => i.id);
assert(!unlockAt(characters, 999).includes("mint"));
assert(unlockAt(characters, 1000).includes("mint"));
const main = fs.readFileSync("docs/js/main.js", "utf8");
assert(!main.includes("innerHTML"), "no innerHTML");
assert(main.includes("validate"), "save validation present");
const audio = fs.readFileSync("docs/js/audio.js", "utf8");
assert(audio.includes("maxOverlap"), "overlap cap");
assert(
  !fs.existsSync("docs/characters") && !fs.existsSync("docs/sounds"),
  "no undocumented media dirs",
);
console.log("smoke tests OK");

// Corrupt-save validation: extract validate() with its dependencies stubbed.
const mainSrc = fs.readFileSync("docs/js/main.js", "utf8");
const validateSrc = mainSrc.slice(
  mainSrc.indexOf("function defaults"),
  mainSrc.indexOf("function faceSVG"),
);
global.window.CHEW_DATA = window.CHEW_DATA;
eval(validateSrc);
const bad = validate({
  highScore: -5,
  totalClicks: "x",
  volume: 9,
  unlockedChars: "nope",
  selectedChar: "ghost",
  lang: "fr",
});
assert.strictEqual(bad.highScore, 0);
assert.strictEqual(bad.volume, 1);
assert.deepStrictEqual(bad.unlockedChars, ["round"]);
assert.strictEqual(bad.selectedChar, "round");
assert.strictEqual(bad.lang, "ar");
console.log("corrupt-save validation OK");

// --- Depth: data integrity, validate() boundaries, audio safety caps ---
const soundIds = new Set(sounds.map((s) => s.id));
assert.strictEqual(soundIds.size, sounds.length, "sound ids unique");
for (const s of sounds) {
  assert(s.name.ar && s.name.en, "sound bilingual name");
  assert(s.kind, "sound kind present");
}
// Unlock ladder: strictly increasing, starts free, both lists aligned.
for (const list of [characters, sounds]) {
  assert.strictEqual(list[0].unlock, 0, "first item free");
  for (let i = 1; i < list.length; i++)
    assert(list[i].unlock > list[i - 1].unlock, "unlock thresholds increase");
}
assert.strictEqual(characters[0].id, "round");
assert.strictEqual(sounds[0].id, "soft");
// validate(): defaults for junk, clamps, dedupes, floors, keeps valid picks.
assert.deepStrictEqual(validate(null).unlockedChars, ["round"]);
assert.deepStrictEqual(validate("junk").unlockedSounds, ["soft"]);
const clamped = validate({
  highScore: 12.9,
  totalClicks: 1000,
  volume: -2,
  muted: 1,
  vibrate: false,
  lang: "en",
  unlockedChars: ["mint", "mint", "ghost"],
  unlockedSounds: [],
  selectedChar: "mint",
  selectedSound: "crunch",
});
assert.strictEqual(clamped.highScore, 12);
assert.strictEqual(clamped.totalClicks, 1000);
assert.strictEqual(clamped.volume, 0);
assert.strictEqual(clamped.muted, true);
assert.strictEqual(clamped.vibrate, false);
assert.strictEqual(clamped.lang, "en");
assert.deepStrictEqual(clamped.unlockedChars.sort(), ["mint", "round"]);
assert.deepStrictEqual(clamped.unlockedSounds, ["soft"]); // empty list re-adds free item
assert.strictEqual(clamped.selectedChar, "mint"); // unlocked pick kept
assert.strictEqual(clamped.selectedSound, "soft"); // locked pick rejected
assert.strictEqual(validate({ volume: NaN }).volume, 0.7);
assert.strictEqual(validate({ highScore: Infinity }).highScore, 0);
// I18N parity: extract the table and compare AR/EN keys.
const i18nSrc = mainSrc.slice(mainSrc.indexOf("const I18N"), mainSrc.indexOf("const KEY"));
eval(i18nSrc.replace(/const I18N\s*=/, "globalThis.__I18N ="));
assert.deepStrictEqual(
  Object.keys(globalThis.__I18N.ar).sort(),
  Object.keys(globalThis.__I18N.en).sort(),
);
assert(globalThis.__I18N.en.locked(5).includes("5"));
// AudioEngine: volume clamp + overlap cap without a real AudioContext.
global.window.AudioContext = undefined;
eval(fs.readFileSync("docs/js/audio.js", "utf8").replace('"use strict";', ""));
const engine = new window.AudioEngine();
engine.setVolume(5);
assert.strictEqual(engine.volume, 1);
engine.setVolume(-1);
assert.strictEqual(engine.volume, 0);
engine.setVolume("loud");
assert.strictEqual(engine.volume, 0);
engine.setMuted(1);
assert.strictEqual(engine.muted, true);
engine.play("soft"); // muted: returns before touching AudioContext
assert.strictEqual(engine.active, 0);
assert.strictEqual(engine.maxOverlap, 3);
console.log("depth tests OK");
