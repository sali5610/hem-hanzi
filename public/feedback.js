// Listen before navigation and board redraws replace the activated element.
(() => {
  const cues = [
    ['.herb-drawer', 'drawer'],
    ['.shop-sign,.shop-cat,.shop-front,.street-resume,.back-link,.herb-back,#mainnav a,.activity-row,#startlesson,#nextstage', 'navigate'],
    ['.archive-card,[data-roundcard],.quick-card-open', 'paper'],
    ['#hint', 'hint'],
    ['#open-settings,#settings-close,#continue,#grade-yes,#grade-no,#closebook,#restart', 'tap']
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
  ambience.preload = 'auto';
  ambience.src = 'assets/audio/warm-lane-48s.wav?v=1';
  let enabled = true;
  if(typeof progress.audioPreferences?.musicEnabled==='boolean')enabled=progress.audioPreferences.musicEnabled;
  else try { enabled = localStorage.getItem(scoped('lane-audio')) !== 'off'; } catch {}
  const syncMusicControls = () => {
    document.querySelectorAll('[data-lane-sound]').forEach(input => { input.checked = enabled; });
  };
  let playPending=false, musicWasActive=false, resumeAfterPending=false;
  function pauseForSpeech(){
    if(!ambience.paused||playPending){musicWasActive=true;ambience.pause();}
  }
  function resumeAfterSpeech(){
    if(!musicWasActive)return;
    if(playPending){resumeAfterPending=true;return;}
    musicWasActive=false;play();
  }
  if(typeof speechAudioHooks!=='undefined'){
    speechAudioHooks.pauseMusic=pauseForSpeech;
    speechAudioHooks.resumeMusic=resumeAfterSpeech;
  }
  function play() {
    if (!enabled || mixerLevels.music===0 || document.hidden || activeSpeech || !ambience.paused || playPending) return;
    unlockAudio();setMediaVolume(ambience,'music');
    playPending=true;
    Promise.resolve(ambience.play()).then(() => {
      if(document.hidden||!enabled||mixerLevels.music===0||activeSpeech)ambience.pause();
    }).catch(error => {
      if (error.name === 'NotAllowedError' || error.name === 'AbortError') return;
      // Playback failure is not a user's preference. Keep the switch on.
      const message = 'Chưa tải được nhạc sân trà. Bật lại để thử.';
      document.querySelector('#appnotice').textContent = message;
      settingsStatus.textContent = message;
      settingsStatus.hidden = false;
    }).finally(()=>{playPending=false;if(resumeAfterPending){resumeAfterPending=false;resumeAfterSpeech();}});
  }
  const settings = document.querySelector('#settings-dialog');
  const syncVolumes = () => {
    settings.querySelectorAll?.('[data-volume]').forEach(input=>{
      const percent=Math.round(mixerLevels[input.dataset.volume]*100);
      input.value=String(percent);
      const output=settings.querySelector('[data-volume-output="'+input.dataset.volume+'"]');
      if(output)output.textContent=percent+'%';
    });
  };
  settings.addEventListener?.('input',event=>{
    const input=event.target;
    if(!input.matches('[data-volume]'))return;
    const channel=input.dataset.volume;
    setAudioLevel(channel,Number(input.value)/100);
    syncVolumes();
    if(channel==='music'){
      setMediaVolume(ambience,'music');
      if(mixerLevels.music===0)ambience.pause();else play();
    }
  });
  const settingsStatus = document.querySelector('#settings-audio-status');
  document.querySelector('#open-settings').onclick = () => {
    if (settings.open) return;
    syncMusicControls();syncVolumes();
    document.querySelector('#sound').checked = progress.sound !== false;
    settings.showModal();
  };
  document.querySelector('#settings-close').onclick = () => settings.close();
  settings.addEventListener?.('close',()=>{if(typeof flushAccountPreferences==='function')flushAccountPreferences();});
  document.addEventListener('change', event => {
    if (!event.target.matches('[data-lane-sound]')) {
      if(event.target.matches('[data-volume],#sound')&&typeof flushAccountPreferences==='function')flushAccountPreferences();
      return;
    }
    enabled = event.target.checked;
    settingsStatus.hidden = true;
    settingsStatus.textContent = '';
    try { saveAudioPreference('musicEnabled',enabled); } catch(error) { if(typeof gameStorage!=='undefined'&&gameStorage.atomicActions)throw error; }
    syncMusicControls();
    if (enabled) {playPending=false;play();} else ambience.pause();
    if(typeof flushAccountPreferences==='function')flushAccountPreferences();
  });
  // Unlock the initial soundtrack on a game gesture, never on a pronunciation tap.
  document.addEventListener('click', event => {
    if (!event.isTrusted) return;
    if (event.target.closest('[data-example],[data-pattern],#listen,#quicklisten,#open-settings,#settings-dialog')) return;
    play();
  });
  const pauseForBackground=()=>{musicWasActive=false;resumeAfterPending=false;ambience.pause();};
  const resumeMusic=()=>{if(!document.hidden)play();};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseForBackground();else resumeMusic();});
  if(typeof window!=='undefined'){
    window.addEventListener?.('pagehide',pauseForBackground);
    window.addEventListener?.('pageshow',resumeMusic);
    window.addEventListener?.('focus',resumeMusic);
  }
  syncMusicControls();syncVolumes();
  play();
})();
