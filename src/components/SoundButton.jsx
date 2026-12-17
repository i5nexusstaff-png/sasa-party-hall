import { useSyncExternalStore } from 'react';
import { FaVolumeMute, FaVolumeUp } from 'react-icons/fa';
import { onSoundChange, soundState, toggleSound } from '../lib/sound';

/** Turns the sound of the ad videos on and off. */
export default function SoundButton({ className = '' }) {
  const state = useSyncExternalStore(onSoundChange, soundState);
  return (
    <button
      type="button"
      data-sound-button
      onClick={toggleSound}
      aria-label={state === 'on' ? 'Turn sound off' : 'Turn sound on'}
      className={`flex h-11 min-w-[2.75rem] shrink-0 items-center justify-center gap-2 rounded-full border border-gold/70 bg-dark/70
                  text-sm font-semibold text-gold-light transition-colors duration-300 hover:bg-gold hover:text-dark
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light ${state === 'blocked' ? 'sm:px-4' : ''} ${className}`}
    >
      {state === 'on' ? <FaVolumeUp size={16} /> : <FaVolumeMute size={16} />}
      {state === 'blocked' && <span className="hidden sm:inline">Tap for sound</span>}
    </button>
  );
}
