// Every ad video on the website plays through here, so that only one is heard at
// a time and all of them go silent when the visitor leaves.
const players = new Map(); // video element -> { play, sound, rank, onFail }
const listeners = new Set();

let wanted = true; // the visitor's choice on the sound button
let blocked = false; // browsers refuse sound until the visitor has touched the page
let away = false; // another window is in use

function apply() {
  let loud = null;
  if (wanted && !blocked && !away) {
    for (const [v, p] of players) {
      if (p.play && p.sound && (!loud || p.rank >= players.get(loud).rank)) loud = v;
    }
  }
  for (const [v, p] of players) {
    v.muted = v !== loud;
    if (!p.play || document.hidden) v.pause();
    else if (!v.ended && (v.paused || v === loud)) start(v, p);
  }
  listeners.forEach((fn) => fn());
}

function start(v, p) {
  const aloud = !v.muted;
  v.play().catch((e) => {
    if (e.name !== 'NotAllowedError' || !players.has(v)) return;
    if (!aloud) p.onFail?.(); // low-power phones refuse even silent videos
    else if (!blocked) {
      blocked = true; // carry on silently until the first tap
      apply();
    }
  });
}

/** Adds or updates a video. The highest `rank` that wants sound is the one heard. */
export function setPlayer(video, options) {
  players.set(video, options);
  apply();
}

export function removePlayer(video) {
  video.muted = true;
  video.pause();
  players.delete(video);
  apply();
}

/** 'on', 'off' (the visitor's choice) or 'blocked' (waiting for the first tap) */
export const soundState = () => (!wanted ? 'off' : blocked ? 'blocked' : 'on');

export function toggleSound() {
  wanted = soundState() !== 'on';
  blocked = false;
  apply();
}

export function onSoundChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// The first tap or key press anywhere turns the sound on. The sound button does its own work.
function onGesture(e) {
  if ((!blocked && !away) || e.target.closest?.('[data-sound-button]')) return;
  if (navigator.userActivation && !navigator.userActivation.isActive) return; // only a scroll
  blocked = false;
  away = false;
  apply();
}
// Not while the pages are being pre-built (scripts/prerender.mjs), where there is no browser
if (typeof window !== 'undefined') {
  ['pointerup', 'touchend', 'click', 'keydown'].forEach((type) => window.addEventListener(type, onGesture));

  // Another tab, a closed tab, another window or another app
  document.addEventListener('visibilitychange', apply);
  window.addEventListener('pagehide', () => players.forEach((_, v) => v.pause()));
  window.addEventListener('pageshow', apply);
  window.addEventListener('focus', () => { away = false; apply(); });
  window.addEventListener('blur', () => setTimeout(() => {
    away = !document.hasFocus(); // still true while the visitor uses the map inside our page
    apply();
  }));
}
