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
  function createAmbience(){
    const audio=new Audio();
    audio.loop=true;audio.preload='auto';audio.src='assets/audio/warm-lane-48s.wav?v=1';
    return audio;
  }
  let ambience=createAmbience();
  let enabled = true;
  if(typeof progress.audioPreferences?.musicEnabled==='boolean')enabled=progress.audioPreferences.musicEnabled;
  else try { enabled = localStorage.getItem(scoped('lane-audio')) !== 'off'; } catch {}
  const syncMusicControls = () => {
    document.querySelectorAll('[data-lane-sound]').forEach(input => { input.checked = enabled; });
  };
  let playPending=null, musicWasActive=false, resumeAfterPending=false;
  function renewAmbience(){
    const old=ambience,position=old.currentTime;
    if(typeof discardMedia==='function')discardMedia(old);else old.pause();
    ambience=createAmbience();
    if(Number.isFinite(position)&&position>0)try{ambience.currentTime=position;}catch{}
  }
  function invalidateMusicStart(){
    if(playPending){clearTimeout(playPending.timer);playPending=null;}
  }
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
    // After the audio graph is rebuilt or resumes, the old player is bound to a dead route.
    speechAudioHooks.renewMusic=()=>{if(typeof mediaRouteUnavailable==='function'&&mediaRouteUnavailable(ambience))renewAmbience();if(!musicWasActive)play();};
  }
  function play() {
    if (!enabled || mixerLevels.music===0 || document.hidden || (typeof audioPageInactive!=='undefined'&&audioPageInactive) || activeSpeech || playPending) return;
    unlockAudio();
    if(typeof mediaRouteUnavailable==='function'&&mediaRouteUnavailable(ambience))renewAmbience();
    if(!ambience.paused)return;
    setMediaVolume(ambience,'music',1,typeof audioContext!=='undefined'&&!!audioContext&&audioContext.state!=='running');
    const player=ambience,attempt={player,timer:null};playPending=attempt;
    attempt.timer=setTimeout(()=>{
      if(playPending!==attempt)return;
      playPending=null;renewAmbience();resumeAfterPending=false;
      // Retry on the next real interaction, never replay a stale request.
    },3500);
    const failure=error=>{
      if(playPending!==attempt)return;
      if(error?.name==='NotAllowedError'||error?.name==='AbortError')return;
      const message='Chưa tải được nhạc sân trà. Bật lại để thử.';
      document.querySelector('#appnotice').textContent=message;
      settingsStatus.textContent=message;settingsStatus.hidden=false;
    };
    let started;
    try{started=player.play();}catch(error){failure(error);invalidateMusicStart();return;}
    Promise.resolve(started).then(()=>{
      if(player!==ambience||document.hidden||(typeof audioPageInactive!=='undefined'&&audioPageInactive)||!enabled||mixerLevels.music===0||activeSpeech)player.pause();
    }).catch(failure).finally(()=>{
      if(playPending!==attempt)return;
      invalidateMusicStart();
      if(resumeAfterPending){resumeAfterPending=false;resumeAfterSpeech();}
    });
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
    if (enabled) {play();} else ambience.pause();
    if(typeof flushAccountPreferences==='function')flushAccountPreferences();
  });
  // Unlock the initial soundtrack on a game gesture, never on a pronunciation tap.
  document.addEventListener('click', event => {
    if (!event.isTrusted) return;
    if (event.target.closest('[data-example],[data-pattern],#listen,#quicklisten,#open-settings,#settings-dialog')) return;
    play();
  });
  const pauseForBackground=()=>{musicWasActive=false;resumeAfterPending=false;if(playPending){invalidateMusicStart();renewAmbience();}else ambience.pause();};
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
