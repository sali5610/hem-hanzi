// Listen before navigation and board redraws replace the activated element.
(() => {
  const cues = [
    ['.herb-drawer', 'drawer'],
    ['.shop-sign,.shop-cat,.shop-front,.street-resume,.back-link,#mainnav a,.activity-row,#startlesson,#nextstage', 'navigate'],
    ['.archive-card,[data-roundcard],.quick-card-open,[data-piece],[data-slot]', 'paper'],
    ['#hint', 'hint']
  ];
  document.addEventListener('click', event => {
    if (!event.isTrusted || event.target.closest(':disabled,[aria-disabled="true"]')) return;
    for (const [selector, cue] of cues) {
      const control = event.target.closest(selector);
      if (!control) continue;
      if (control.hash && control.hash === location.hash) return;
      if (control.id === 'hint' && (locked || hints <= 0 || matched === total())) return;
      gameTone(cue);
      break;
    }
  }, true);
})();

(() => {
  const ambience = new Audio();
  ambience.loop = true;
  ambience.volume = 1;
  let enabled = true;
  try { enabled = localStorage.getItem(scoped('lane-audio')) !== 'off'; } catch {}
  const sync = () => {
    document.querySelectorAll('[data-lane-sound]').forEach(input => { input.checked = enabled; });
  };
  let started = false;
  let resumeOnReturn = false;
  function play() {
    if (!enabled || document.hidden || activeSpeech || !ambience.paused) return;
    if (!ambience.src) ambience.src = 'assets/audio/san-tra-dan-tranh-90s.mp3';
    ambience.play().then(() => { started = true; }).catch(error => {
      if (error.name === 'NotAllowedError' || error.name === 'AbortError') return;
      enabled = false;
      sync();
      document.querySelector('#appnotice').textContent = 'Chưa tải được nhạc sân trà. Bật lại để thử.';
    });
  }
  let tipTimer;
  document.addEventListener('change', event => {
    if (!event.target.matches('[data-lane-sound]')) return;
    enabled = event.target.checked;
    const control = event.target.closest('.lane-control');
    control.querySelector('.lane-tip').textContent = enabled ? 'Đã bật âm nền' : 'Đã tắt âm nền';
    control.classList.add('show-tip');
    clearTimeout(tipTimer);
    tipTimer = setTimeout(() => control.classList.remove('show-tip'), 1500);
    try { localStorage.setItem(scoped('lane-audio'), enabled ? 'on' : 'off'); } catch {}
    sync();
    if (enabled) play(); else ambience.pause();
  });
  new MutationObserver(sync).observe(document.querySelector('#learnpage'), {childList:true});
  // Unlock the initial soundtrack on a game gesture, never on a pronunciation tap.
  document.addEventListener('click', event => {
    if (started || !event.isTrusted) return;
    if (event.target.closest('[data-example],[data-pattern],#listen,#quicklisten,.lane-control')) return;
    play();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      resumeOnReturn = !ambience.paused;
      ambience.pause();
    } else if (resumeOnReturn) {
      resumeOnReturn = false;
      play();
    }
  });
  sync();
  play();
})();
