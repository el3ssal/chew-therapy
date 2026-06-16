class SaveManager {
  static KEY = 'chew_therapy_save';

  static save(state) {
    try {
      const data = {
        highScore: state.highScore,
        totalClicks: state.totalClicks,
        selectedChar: state.selectedChar,
        selectedSound: state.selectedSound,
        volume: state.volume,
        muted: state.muted,
        unlockedChars: state.unlockedChars,
        unlockedSounds: state.unlockedSounds
      };
      localStorage.setItem(this.KEY, JSON.stringify(data));
    } catch (e) {}
  }

  static load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) { return null; }
  }

  static reset() {
    localStorage.removeItem(this.KEY);
  }
}

class Game {
  constructor() {
    this.audio = new AudioEngine();
    this.state = this._defaultState();
    this._loadState();
    this._loadedChars = window.CHARACTERS_DATA || [];
    this._loadedSounds = window.SOUNDS_DATA || [];
    this._bindElements();
    this._bindEvents();
    this._render();
    this._updateUI();
    this._checkUnlocks();
  }

  _defaultState() {
    return {
      score: 0,
      highScore: 0,
      totalClicks: 0,
      selectedChar: 'default',
      selectedSound: 'default',
      volume: 0.7,
      muted: false,
      unlockedChars: ['default', 'char1'],
      unlockedSounds: ['default', 'sound1']
    };
  }

  _loadState() {
    const saved = SaveManager.load();
    if (saved) {
      saved.score = 0;
      Object.assign(this.state, saved);
    }
    this.audio.setVolume(this.state.volume);
    if (this.state.muted) this.audio.toggleMute();
  }

  _save() {
    SaveManager.save(this.state);
  }

  _bindElements() {
    const $ = (id) => document.getElementById(id);
    this.el = {
      score: $('score'),
      highScore: $('high-score'),
      charImage: $('character-image'),
      defaultPlaceholder: $('default-placeholder'),
      charList: $('char-list'),
      soundList: $('sound-list'),
      volumeSlider: $('volume-slider'),
      muteToggle: $('mute-toggle'),
      resetBtn: $('reset-btn')
    };
    this.panels = {};
    ['characters', 'sounds', 'settings'].forEach(id => {
      this.panels[id] = $(`panel-${id}`);
    });
  }

  _bindEvents() {
    const app = document.getElementById('app');

    app.addEventListener('click', (e) => {
      if (e.target.closest('.panel') || e.target.closest('.menu-btn')) return;
      this._onClick();
    });

    document.querySelectorAll('.panel').forEach(p => {
      p.addEventListener('click', (e) => e.stopPropagation());
    });

    document.querySelectorAll('.panel-close').forEach(btn => {
      btn.addEventListener('click', () => {
        const panel = btn.closest('.panel');
        panel.classList.add('hidden');
      });
    });

    document.getElementById('btn-characters').addEventListener('click', () => {
      this._togglePanel('characters');
      this._renderCharList();
    });
    document.getElementById('btn-sounds').addEventListener('click', () => {
      this._togglePanel('sounds');
      this._renderSoundList();
    });
    document.getElementById('btn-settings').addEventListener('click', () => {
      this._togglePanel('settings');
    });

    this.el.volumeSlider.addEventListener('input', (e) => {
      this.state.volume = parseInt(e.target.value) / 100;
      this.audio.setVolume(this.state.volume);
      this._save();
    });

    this.el.muteToggle.addEventListener('change', (e) => {
      this.state.muted = !e.target.checked;
      this.audio.toggleMute();
      this._save();
    });

    this.el.resetBtn.addEventListener('click', () => {
      if (confirm('سيتم حذف كل التقدم! هل أنت متأكد؟')) {
        SaveManager.reset();
        location.reload();
      }
    });

    document.addEventListener('click', (e) => {
      Object.values(this.panels).forEach(p => {
        if (!p.classList.contains('hidden') && !p.contains(e.target) && !e.target.closest('.menu-btn')) {
          p.classList.add('hidden');
        }
      });
    });
  }

  _onClick() {
    this.audio.init();
    this.audio.ensureResumed();

    this.state.score++;
    this.state.totalClicks++;

    if (this.state.score > this.state.highScore) {
      this.state.highScore = this.state.score;
      this._updateHighScoreDisplay();
    }

    this._animateClick();
    if (navigator.vibrate) navigator.vibrate(15);
    this._playSound();
    this._updateScoreDisplay();
    if (this._checkUnlocks()) {
      this._renderCharList();
      this._renderSoundList();
    }
    this._save();
  }

  _animateClick() {
    const el = this.el.charImage;
    el.style.transform = 'scale(0.92)';
    clearTimeout(this._animTimeout);
    this._animTimeout = setTimeout(() => {
      el.style.transform = 'scale(1)';
    }, 80);
  }

  _playSound() {
    const sound = this._loadedSounds.find(s => s.id === this.state.selectedSound);
    if (sound && this.state.unlockedSounds.includes(sound.id)) {
      this.audio.play(sound.file);
    } else {
      this.audio.play('default');
    }
  }

  _updateScoreDisplay() {
    this.el.score.textContent = this.state.score;
  }

  _updateHighScoreDisplay() {
    this.el.highScore.textContent = 'HIGH ' + this.state.highScore;
  }

  _checkUnlocks() {
    let newUnlock = false;
    for (const ch of this._loadedChars) {
      if (this.state.unlockedChars.includes(ch.id)) continue;
      if (this.state.totalClicks >= ch.unlockScore) {
        this.state.unlockedChars.push(ch.id);
        newUnlock = true;
      }
    }
    for (const s of this._loadedSounds) {
      if (this.state.unlockedSounds.includes(s.id)) continue;
      if (this.state.totalClicks >= s.unlockScore) {
        this.state.unlockedSounds.push(s.id);
        newUnlock = true;
      }
    }
    return newUnlock;
  }

  _render() {
    this.el.score.textContent = this.state.score;
    this.el.highScore.textContent = 'HIGH ' + this.state.highScore;
    this._updateCharacterDisplay();
    this.el.volumeSlider.value = this.state.volume * 100;
    this.el.muteToggle.checked = !this.state.muted;
  }

  _updateCharacterDisplay() {
    const img = this.el.charImage.querySelector('img');
    if (this.state.selectedChar === 'default') {
      if (img) img.remove();
      this.el.defaultPlaceholder.hidden = false;
    } else {
      const char = this._loadedChars.find(c => c.id === this.state.selectedChar);
      if (char && this.state.unlockedChars.includes(char.id)) {
        this.el.defaultPlaceholder.hidden = true;
        if (img) {
          img.src = char.file;
        } else {
          const newImg = document.createElement('img');
          newImg.src = char.file;
          newImg.alt = char.name;
          this.el.charImage.appendChild(newImg);
        }
      } else {
        if (img) img.remove();
        this.el.defaultPlaceholder.hidden = false;
        this.state.selectedChar = 'default';
        this._save();
      }
    }
  }

  _togglePanel(id) {
    const panel = this.panels[id];
    const isHidden = panel.classList.contains('hidden');
    Object.values(this.panels).forEach(p => p.classList.add('hidden'));
    if (isHidden) panel.classList.remove('hidden');
  }

  _renderCharList() {
    const list = this.el.charList;
    list.innerHTML = '';

    this._addItemCard(list, {
      id: 'default', name: 'Default', locked: false, active: this.state.selectedChar === 'default'
    }, () => {
      this.state.selectedChar = 'default';
      this._save();
      this._updateCharacterDisplay();
      this._renderCharList();
    });

    for (const ch of this._loadedChars) {
      const locked = !this.state.unlockedChars.includes(ch.id);
      this._addItemCard(list, {
        id: ch.id, name: ch.name, file: ch.file,
        locked, active: this.state.selectedChar === ch.id,
        clickable: !locked, unlockScore: ch.unlockScore
      }, () => {
        if (locked) return;
        this.state.selectedChar = ch.id;
        this._save();
        this._updateCharacterDisplay();
        this._renderCharList();
      });
    }

    if (this._loadedChars.length === 0) {
      list.innerHTML = '<div class="empty-msg">ضع صوراً في مجلد characters ثم شغّل generate-characters.js</div>';
    }
  }

  _renderSoundList() {
    const list = this.el.soundList;
    list.innerHTML = '';

    this._addItemCard(list, {
      id: 'default', name: 'Default', locked: false, active: this.state.selectedSound === 'default',
      icon: '🔊'
    }, () => {
      this.state.selectedSound = 'default';
      this._save();
      this._renderSoundList();
    });

    for (const s of this._loadedSounds) {
      const locked = !this.state.unlockedSounds.includes(s.id);
      this._addItemCard(list, {
        id: s.id, name: s.name, locked, active: this.state.selectedSound === s.id,
        clickable: !locked, icon: '🎵', unlockScore: s.unlockScore
      }, () => {
        if (locked) return;
        this.state.selectedSound = s.id;
        this._save();
        this._renderSoundList();
      });
    }

    if (this._loadedSounds.length === 0) {
      list.innerHTML += '<div class="empty-msg">ضع ملفات صوت في مجلد sounds ثم شغّل generate-sounds.js</div>';
    }
  }

  _addItemCard(container, opts, onClick) {
    const div = document.createElement('div');
    div.className = 'item-card';
    if (opts.active) div.classList.add('active');
    if (opts.locked) div.classList.add('locked');
    if (opts.clickable) div.classList.add('clickable');

    let thumbHtml = '';
    if (opts.id === 'default') {
      thumbHtml = '<div class="item-thumb" style="font-size:22px">⭐</div>';
    } else if (opts.file) {
      thumbHtml = `<img class="item-thumb" src="${opts.file}" alt="${opts.name}">`;
    } else {
      thumbHtml = `<div class="item-thumb">${opts.icon || '📄'}</div>`;
    }

    let desc;
    if (opts.locked && opts.unlockScore) {
      const remaining = Math.max(0, opts.unlockScore - this.state.totalClicks);
      desc = remaining > 0 ? 'مقفول - ' + remaining + ' نقرة للفتح' : 'مقفول';
    } else if (opts.locked) {
      desc = 'مقفول';
    } else if (opts.active) {
      desc = 'مُحدد حالياً';
    } else {
      desc = 'اضغط للاختيار';
    }

    div.innerHTML = `
      ${thumbHtml}
      <div class="item-info">
        <div class="item-name">${opts.name} ${opts.locked ? '🔒' : ''}</div>
        <div class="item-desc">${desc}</div>
        ${opts.locked && opts.unlockScore ? `<div class="progress-bar"><div class="progress-fill" style="width:${Math.min(100, (this.state.totalClicks / opts.unlockScore) * 100)}%"></div></div>` : ''}
      </div>
    `;

    if (opts.clickable) {
      div.addEventListener('click', onClick);
    }
    container.appendChild(div);
  }

  _updateUI() {
    this._renderCharList();
    this._renderSoundList();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const game = new Game();
  window.game = game;
});
