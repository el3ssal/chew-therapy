<p align="center"><img src="docs/icon.png" alt="Chew Therapy icon" width="96" height="96"></p>

# Chew Therapy — لعبة مضغ خفيفة

[![CI](https://github.com/el3ssal/chew-therapy/actions/workflows/ci.yml/badge.svg)](https://github.com/el3ssal/chew-therapy/actions/workflows/ci.yml)
[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue.svg)](#license)

[English](#english) · [العربية](#العربية) · **[Play / العب](https://el3ssal.github.io/chew-therapy/)**

> Screenshot: pending capture from the live site after merge (not fabricated).

## English

A lightweight bilingual clicker toy: tap the character, hear synthesized
chewing sounds, and unlock new characters and sounds as your clicks grow.
**For fun and relaxation — not medical treatment**, despite the name.

### Features
- Arabic (RTL) + English UI with a language toggle, saved locally
- Sounds synthesized with WebAudio — zero audio files, overlap-capped and
  volume-limited for hearing safety
- Original SVG characters generated in code — zero image files
- Unlocks at 1,000 / 3,000 / 6,000 / 10,000 / 15,000 total clicks
- Local save with validation, volume/mute/vibration settings
- Keyboard accessible, zoom allowed, reduced-motion respected
- Offline-capable PWA (service worker), no tracking, no external requests

### How it works
Vanilla HTML/CSS/JavaScript in `docs/` (GitHub Pages `main:/docs`), no
dependencies, no build step. Run locally: `python3 -m http.server -d docs`.

### Known limits
- Unlock pacing is a deliberate grind (every 1,000 clicks); session score
  resets on reload while total clicks/high score persist.

## العربية

لعبة clicker خفيفة ثنائية اللغة: انقر على الشخصية، اسمع أصوات مضغ
مُصنّعة برمجيًا، وافتح شخصيات وأصواتًا جديدة كلما زادت نقراتك.
**للتسلية والاسترخاء — ليست علاجًا طبيًا** رغم الاسم.

### المميزات
- واجهة عربية RTL وإنجليزية بمبدّل لغة يُحفظ محليًا
- أصوات مُصنّعة بـ WebAudio — بلا ملفات صوت، بسقف تداخل وحد حجم آمن
- شخصيات SVG أصلية مولّدة بالكود — بلا ملفات صور
- فتح عند 1000 / 3000 / 6000 / 10000 / 15000 نقرة إجمالية
- حفظ محلي مع تحقق، وإعدادات صوت وكتم واهتزاز
- وصول كامل بالكيبورد، تكبير مسموح، احترام تقليل الحركة
- تعمل دون اتصال (PWA)، بلا تتبع وبلا طلبات خارجية

### طريقة العمل
HTML/CSS/JavaScript خام في `docs/` (GitHub Pages من `main:/docs`)، بلا
اعتماديات وبلا خطوة بناء. تشغيل محلي: `python3 -m http.server -d docs`.

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md). Never add media without a documented
source and license in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## License
Dual-licensed under **MIT OR Apache-2.0** — see [LICENSE-MIT](LICENSE-MIT)
and [LICENSE-APACHE](LICENSE-APACHE). No third-party media is included.

## Identity / الهوية

Rebuilt 12 Dec 2026 on Ahmed Elassal preferred identity: eye-comfortable off-white dotted background, indigo + petroleum + yellow accents, Georgia headings. أعيد بناؤه على هوية أحمد المفضلة: خلفية بيضاء مريحة منقطة، نيلي وبترولي وأصفر، وعناوين Georgia.
